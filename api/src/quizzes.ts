import type { FastifyInstance } from 'fastify';
import type { Database } from './database.ts';

interface Quiz {
  id: number;
  title: string;
  icon: string;
  color: string;
  pointsPerQuestion: number;
  durationInMinutes: number;
  questions: {
    id: number;
    question: string;
    imageUrl: string;
    options: { id: number; option: string }[];
  }[];
}

// Never select is_correct here: the app must not know the answers before submitting.
const LIST_QUIZZES = `
  SELECT
    z.id,
    z.title,
    z.icon,
    z.color,
    z.points_per_question AS "pointsPerQuestion",
    z.duration_in_minutes AS "durationInMinutes",
    json_agg(
      json_build_object('id', q.id, 'question', q.question, 'imageUrl', q.image_url, 'options', o.options)
      ORDER BY q.position
    ) AS questions
  FROM quizzes z
  JOIN questions q ON q.quiz_id = z.id
  JOIN LATERAL (
    SELECT json_agg(json_build_object('id', id, 'option', option) ORDER BY position) AS options
    FROM options
    WHERE question_id = q.id
  ) o ON true
  GROUP BY z.id
  ORDER BY z.id
`;

const LIST_CORRECT_OPTIONS = `
  SELECT o.id
  FROM questions q
  JOIN options o ON o.question_id = q.id AND o.is_correct
  WHERE q.quiz_id = $1
  ORDER BY q.position
`;

const MAX_INTEGER = 2_147_483_647;

const submissionSchema = {
  params: {
    type: 'object',
    properties: { id: { type: 'integer', minimum: 1, maximum: MAX_INTEGER } },
    required: ['id'],
  },
  body: {
    type: 'object',
    properties: {
      answers: { type: 'array', maxItems: 500, items: { type: ['integer', 'null'] } },
    },
    required: ['answers'],
    additionalProperties: false,
  },
};

interface SubmissionRoute {
  Params: { id: number };
  /** Option id chosen for each question, in question order. null = not answered. */
  Body: { answers: (number | null)[] };
}

export function registerQuizRoutes(app: FastifyInstance, db: Database) {
  app.get('/api/quizzes', () => db.query<Quiz>(LIST_QUIZZES));

  app.post<SubmissionRoute>('/api/quizzes/:id/submissions', { schema: submissionSchema }, async (request, reply) => {
    const { answers } = request.body;
    const rows = await db.query<{ id: number }>(LIST_CORRECT_OPTIONS, [request.params.id]);
    const correctOptionIds = rows.map(({ id }) => id);

    if (correctOptionIds.length === 0) {
      return reply.code(404).send({ message: 'Quiz não encontrado.' });
    }
    if (answers.length !== correctOptionIds.length) {
      return reply.code(400).send({ message: 'O número de respostas não bate com o de questões.' });
    }

    return {
      correctCount: correctOptionIds.filter((id, index) => id === answers[index]).length,
      total: correctOptionIds.length,
      correctOptionIds,
    };
  });
}
