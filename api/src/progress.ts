import type { FastifyInstance, FastifyReply } from 'fastify';
import type { Database } from './database.ts';

/** Option id chosen for each question, in question order. null = not answered. */
type Answers = (number | null)[];

interface Attempt {
  quizId: number;
  answers: Answers;
  currentIndex: number;
  elapsedSeconds: number;
  updatedAt: number;
}

interface Result {
  quizId: number;
  answers: Answers;
  correctOptionIds: number[];
  correctCount: number;
  total: number;
  elapsedSeconds: number;
  finishedAt: number;
}

const MAX_RESULTS = 50;
const MAX_INTEGER = 2_147_483_647;

const toMilliseconds = (column: string) => `round(extract(epoch FROM ${column}) * 1000)::float8`;

const RESULT_COLUMNS = `
  quiz_id AS "quizId",
  answers,
  correct_option_ids AS "correctOptionIds",
  correct_count AS "correctCount",
  total,
  elapsed_seconds AS "elapsedSeconds",
  ${toMilliseconds('finished_at')} AS "finishedAt"
`;

const quizParams = {
  type: 'object',
  properties: { id: { type: 'integer', minimum: 1, maximum: MAX_INTEGER } },
  required: ['id'],
};
const answersSchema = { type: 'array', maxItems: 500, items: { type: ['integer', 'null'] } };
const elapsedSchema = { type: 'integer', minimum: 0, maximum: MAX_INTEGER };

const attemptSchema = {
  params: quizParams,
  body: {
    type: 'object',
    properties: {
      answers: answersSchema,
      currentIndex: { type: 'integer', minimum: 0, maximum: MAX_INTEGER },
      elapsedSeconds: elapsedSchema,
    },
    required: ['answers', 'currentIndex', 'elapsedSeconds'],
    additionalProperties: false,
  },
};

const submissionSchema = {
  params: quizParams,
  body: {
    type: 'object',
    properties: { answers: answersSchema, elapsedSeconds: elapsedSchema },
    required: ['answers', 'elapsedSeconds'],
    additionalProperties: false,
  },
};

const ratingSchema = {
  params: quizParams,
  body: {
    type: 'object',
    properties: { rating: { type: 'integer', minimum: 1, maximum: 5 } },
    required: ['rating'],
    additionalProperties: false,
  },
};

interface QuizRoute {
  Params: { id: number };
}

const quizNotFound = (reply: FastifyReply) => reply.code(404).send({ message: 'Quiz não encontrado.' });

/** Everything here belongs to request.user, so the routes must be registered after requireUser. */
export function registerProgressRoutes(app: FastifyInstance, db: Database) {
  /** Returns undefined when the quiz does not exist. */
  const findQuiz = async (quizId: number) => {
    const [quiz] = await db.query<{ seconds: number; correctOptionIds: number[] }>(
      `SELECT z.duration_in_minutes * 60 AS seconds, json_agg(o.id ORDER BY q.position) AS "correctOptionIds"
       FROM quizzes z
       JOIN questions q ON q.quiz_id = z.id
       JOIN options o ON o.question_id = q.id AND o.is_correct
       WHERE z.id = $1
       GROUP BY z.id`,
      [quizId]
    );
    return quiz;
  };

  app.get('/api/progress', async (request) => {
    const userId = request.user!.id;
    const [attempts, results, ratings] = await Promise.all([
      db.query<Attempt>(
        `SELECT quiz_id AS "quizId", answers, current_index AS "currentIndex", elapsed_seconds AS "elapsedSeconds",
           ${toMilliseconds('updated_at')} AS "updatedAt"
         FROM attempts WHERE user_id = $1`,
        [userId]
      ),
      db.query<Result>(
        `SELECT ${RESULT_COLUMNS} FROM results WHERE user_id = $1 ORDER BY finished_at DESC, id DESC LIMIT $2`,
        [userId, MAX_RESULTS]
      ),
      db.query<{ quizId: number; rating: number }>(
        'SELECT quiz_id AS "quizId", rating FROM ratings WHERE user_id = $1',
        [userId]
      ),
    ]);

    return {
      attempts: Object.fromEntries(attempts.map(({ quizId, ...attempt }) => [quizId, attempt])),
      results,
      ratings: Object.fromEntries(ratings.map(({ quizId, rating }) => [quizId, rating])),
    };
  });

  app.delete('/api/progress', async (request, reply) => {
    const params = [request.user!.id];
    await db.transaction(async (tx) => {
      await tx.query('DELETE FROM attempts WHERE user_id = $1', params);
      await tx.query('DELETE FROM results WHERE user_id = $1', params);
      await tx.query('DELETE FROM ratings WHERE user_id = $1', params);
    });
    return reply.code(204).send();
  });

  app.put<QuizRoute & { Body: { answers: Answers; currentIndex: number; elapsedSeconds: number } }>(
    '/api/quizzes/:id/attempt',
    { schema: attemptSchema },
    async (request, reply) => {
      const { answers, currentIndex, elapsedSeconds } = request.body;
      const quiz = await findQuiz(request.params.id);
      if (!quiz) {
        return quizNotFound(reply);
      }
      const total = quiz.correctOptionIds.length;
      if (answers.length !== total || currentIndex >= total || elapsedSeconds > quiz.seconds) {
        return reply.code(400).send({ message: 'As respostas não batem com o quiz.' });
      }

      await db.query(
        `INSERT INTO attempts (user_id, quiz_id, answers, current_index, elapsed_seconds)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (user_id, quiz_id) DO UPDATE
           SET answers = excluded.answers, current_index = excluded.current_index,
             elapsed_seconds = excluded.elapsed_seconds, updated_at = now()`,
        [request.user!.id, request.params.id, JSON.stringify(answers), currentIndex, elapsedSeconds]
      );
      return reply.code(204).send();
    }
  );

  app.delete<QuizRoute>('/api/quizzes/:id/attempt', { schema: { params: quizParams } }, async (request, reply) => {
    await db.query('DELETE FROM attempts WHERE user_id = $1 AND quiz_id = $2', [request.user!.id, request.params.id]);
    return reply.code(204).send();
  });

  // Grades the answers, saves the result and ends the attempt.
  app.post<QuizRoute & { Body: { answers: Answers; elapsedSeconds: number } }>(
    '/api/quizzes/:id/submissions',
    { schema: submissionSchema },
    async (request, reply) => {
      const { answers, elapsedSeconds } = request.body;
      const quizId = request.params.id;
      const userId = request.user!.id;
      const quiz = await findQuiz(quizId);
      if (!quiz) {
        return quizNotFound(reply);
      }
      const { correctOptionIds, seconds } = quiz;
      if (answers.length !== correctOptionIds.length || elapsedSeconds > seconds) {
        return reply.code(400).send({ message: 'As respostas não batem com o quiz.' });
      }

      const correctCount = correctOptionIds.filter((id, index) => id === answers[index]).length;
      return db.transaction(async (tx) => {
        await tx.query('DELETE FROM attempts WHERE user_id = $1 AND quiz_id = $2', [userId, quizId]);
        const [result] = await tx.query<Result>(
          `INSERT INTO results (user_id, quiz_id, answers, correct_option_ids, correct_count, total, elapsed_seconds)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${RESULT_COLUMNS}`,
          [
            userId,
            quizId,
            JSON.stringify(answers),
            JSON.stringify(correctOptionIds),
            correctCount,
            correctOptionIds.length,
            elapsedSeconds,
          ]
        );
        return result;
      });
    }
  );

  app.put<QuizRoute & { Body: { rating: number } }>(
    '/api/quizzes/:id/rating',
    { schema: ratingSchema },
    async (request, reply) => {
      const [saved] = await db.query(
        `INSERT INTO ratings (user_id, quiz_id, rating)
         SELECT $1, id, $3 FROM quizzes WHERE id = $2
         ON CONFLICT (user_id, quiz_id) DO UPDATE SET rating = excluded.rating
         RETURNING quiz_id`,
        [request.user!.id, request.params.id, request.body.rating]
      );
      return saved ? reply.code(204).send() : quizNotFound(reply);
    }
  );
}
