import type { FastifyInstance } from 'fastify';
import type { Database, Queryable } from './database.ts';
import { cleanSvg, MAX_SVG_LENGTH } from './svg.ts';

interface OptionInput {
  /** Only for an option that already exists. */
  id?: number;
  option: string;
  isCorrect: boolean;
}

interface QuestionInput {
  /** Only for a question that already exists. */
  id?: number;
  question: string;
  imageUrl: string | null;
  options: OptionInput[];
}

interface QuizInput {
  title: string;
  icon: string;
  color: string;
  /** The quiz's own picture, drawn instead of the icon. */
  svg: string | null;
  pointsPerQuestion: number;
  durationInMinutes: number;
  questions: QuestionInput[];
}

const MAX_INTEGER = 2_147_483_647;
const idSchema = { type: 'integer', minimum: 1, maximum: MAX_INTEGER };
const textSchema = (maxLength: number) => ({ type: 'string', maxLength, pattern: '\\S' });

const quizParams = { type: 'object', properties: { id: idSchema }, required: ['id'] };

const optionSchema = {
  type: 'object',
  properties: { id: idSchema, option: textSchema(200), isCorrect: { type: 'boolean' } },
  required: ['option', 'isCorrect'],
  additionalProperties: false,
};

const questionSchema = {
  type: 'object',
  properties: {
    id: idSchema,
    question: textSchema(500),
    // Phones block images without https.
    imageUrl: { type: ['string', 'null'], maxLength: 2000, pattern: '^https://\\S+$' },
    options: {
      type: 'array',
      minItems: 2,
      maxItems: 6,
      items: optionSchema,
    },
  },
  required: ['question', 'imageUrl', 'options'],
  additionalProperties: false,
};

const quizSchema = {
  type: 'object',
  properties: {
    title: textSchema(60),
    icon: { type: 'string', enum: ['book', 'megaphone', 'computer', 'soccer', 'music'] },
    color: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
    svg: { type: ['string', 'null'], maxLength: MAX_SVG_LENGTH },
    pointsPerQuestion: { type: 'integer', minimum: 1, maximum: 1000 },
    durationInMinutes: { type: 'integer', minimum: 1, maximum: 180 },
    questions: { type: 'array', minItems: 1, maxItems: 100, items: questionSchema },
  },
  required: ['title', 'icon', 'color', 'svg', 'pointsPerQuestion', 'durationInMinutes', 'questions'],
  additionalProperties: false,
};

const FIND_QUIZ = `
  SELECT
    z.id,
    z.title,
    z.icon,
    z.color,
    z.svg,
    z.points_per_question AS "pointsPerQuestion",
    z.duration_in_minutes AS "durationInMinutes",
    json_agg(
      json_build_object('id', q.id, 'question', q.question, 'imageUrl', q.image_url, 'options', o.options)
      ORDER BY q.position
    ) AS questions
  FROM quizzes z
  JOIN questions q ON q.quiz_id = z.id
  JOIN LATERAL (
    SELECT json_agg(json_build_object('id', id, 'option', option, 'isCorrect', is_correct) ORDER BY position) AS options
    FROM options
    WHERE question_id = q.id
  ) o ON true
  WHERE z.id = $1
  GROUP BY z.id
`;

const invalidSvg = { message: 'Não deu para usar este SVG. Cole o código completo de um ícone simples.' };
const quizNotFound = { message: 'Quiz não encontrado.' };

const badRequest = (message: string) => Object.assign(new Error(message), { statusCode: 400 });
/** The request names a question or option of another quiz, or the same one twice. */
const invalidId = () => badRequest('Invalid question or option id');

const getIds = (items: { id?: number }[]) => {
  const ids = items.flatMap(({ id }) => id ?? []);
  if (new Set(ids).size !== ids.length) {
    throw invalidId();
  }
  return ids;
};

/**
 * Saves the questions in the order received. The ones with an id are updated instead of created again,
 * so the history of the users keeps pointing to the same options. The ones left out are deleted.
 */
async function saveQuestions(tx: Queryable, quizId: number, questions: QuestionInput[]) {
  if (questions.some(({ options }) => options.filter(({ isCorrect }) => isCorrect).length !== 1)) {
    throw badRequest('Each question must have one correct option');
  }

  await tx.query('DELETE FROM questions WHERE quiz_id = $1 AND NOT (id = ANY ($2::int[]))', [quizId, getIds(questions)]);
  await tx.query(
    `DELETE FROM options
     WHERE question_id IN (SELECT id FROM questions WHERE quiz_id = $1) AND NOT (id = ANY ($2::int[]))`,
    [quizId, getIds(questions.flatMap(({ options }) => options))]
  );
  // Frees the positions and the correct option of each question, which cannot repeat even for a moment.
  await tx.query('UPDATE questions SET position = -position WHERE quiz_id = $1', [quizId]);
  await tx.query(
    `UPDATE options SET position = -position, is_correct = false
     WHERE question_id IN (SELECT id FROM questions WHERE quiz_id = $1)`,
    [quizId]
  );

  for (const [questionIndex, { id, question, imageUrl, options }] of questions.entries()) {
    const values = [quizId, questionIndex + 1, question.trim(), imageUrl];
    const [savedQuestion] = await tx.query<{ id: number }>(
      id === undefined
        ? 'INSERT INTO questions (quiz_id, position, question, image_url) VALUES ($1, $2, $3, $4) RETURNING id'
        : 'UPDATE questions SET position = $2, question = $3, image_url = $4 WHERE quiz_id = $1 AND id = $5 RETURNING id',
      id === undefined ? values : [...values, id]
    );
    if (!savedQuestion) {
      throw invalidId();
    }

    for (const [optionIndex, option] of options.entries()) {
      const optionValues = [savedQuestion.id, optionIndex + 1, option.option.trim(), option.isCorrect];
      const [savedOption] = await tx.query(
        option.id === undefined
          ? 'INSERT INTO options (question_id, position, option, is_correct) VALUES ($1, $2, $3, $4) RETURNING id'
          : 'UPDATE options SET position = $2, option = $3, is_correct = $4 WHERE question_id = $1 AND id = $5 RETURNING id',
        option.id === undefined ? optionValues : [...optionValues, option.id]
      );
      if (!savedOption) {
        throw invalidId();
      }
    }
  }
}

/** Only for admins, so the routes must be registered after requireAdmin. */
export function registerQuizEditorRoutes(app: FastifyInstance, db: Database) {
  // Unlike /api/quizzes, tells which options are correct.
  app.get<{ Params: { id: number } }>(
    '/api/admin/quizzes/:id',
    { schema: { params: quizParams } },
    async (request, reply) => {
      const [quiz] = await db.query(FIND_QUIZ, [request.params.id]);
      return quiz ?? reply.code(404).send(quizNotFound);
    }
  );

  // Lets the app show the picture as it will be saved.
  app.post<{ Body: { svg: string } }>(
    '/api/admin/svg',
    {
      schema: {
        body: {
          type: 'object',
          properties: { svg: { type: 'string', maxLength: MAX_SVG_LENGTH } },
          required: ['svg'],
          additionalProperties: false,
        },
      },
    },
    async (request, reply) => {
      const svg = cleanSvg(request.body.svg);
      return svg === null ? reply.code(400).send(invalidSvg) : { svg };
    }
  );

  app.post<{ Body: QuizInput }>('/api/admin/quizzes', { schema: { body: quizSchema } }, async (request, reply) => {
    const { title, icon, color, pointsPerQuestion, durationInMinutes, questions } = request.body;
    const svg = request.body.svg && cleanSvg(request.body.svg);
    if (svg === null && request.body.svg !== null) {
      return reply.code(400).send(invalidSvg);
    }

    const id = await db.transaction(async (tx) => {
      const [quiz] = await tx.query<{ id: number }>(
        `INSERT INTO quizzes (title, icon, color, points_per_question, duration_in_minutes, svg)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [title.trim(), icon, color, pointsPerQuestion, durationInMinutes, svg || null]
      );
      await saveQuestions(tx, quiz.id, questions);
      return quiz.id;
    });
    return reply.code(201).send({ id });
  });

  app.put<{ Params: { id: number }; Body: QuizInput }>(
    '/api/admin/quizzes/:id',
    { schema: { params: quizParams, body: quizSchema } },
    async (request, reply) => {
      const { title, icon, color, pointsPerQuestion, durationInMinutes, questions } = request.body;
      const svg = request.body.svg && cleanSvg(request.body.svg);
      if (svg === null && request.body.svg !== null) {
        return reply.code(400).send(invalidSvg);
      }

      const isSaved = await db.transaction(async (tx) => {
        const [quiz] = await tx.query<{ id: number }>(
          `UPDATE quizzes
           SET title = $2, icon = $3, color = $4, points_per_question = $5, duration_in_minutes = $6, svg = $7
           WHERE id = $1 RETURNING id`,
          [request.params.id, title.trim(), icon, color, pointsPerQuestion, durationInMinutes, svg || null]
        );
        if (quiz) {
          await saveQuestions(tx, quiz.id, questions);
        }
        return quiz !== undefined;
      });
      return isSaved ? reply.code(204).send() : reply.code(404).send(quizNotFound);
    }
  );

  // Also deletes the history, ratings and attempts of this quiz.
  app.delete<{ Params: { id: number } }>(
    '/api/admin/quizzes/:id',
    { schema: { params: quizParams } },
    async (request, reply) => {
      const [quiz] = await db.query('DELETE FROM quizzes WHERE id = $1 RETURNING id', [request.params.id]);
      return quiz ? reply.code(204).send() : reply.code(404).send(quizNotFound);
    }
  );
}
