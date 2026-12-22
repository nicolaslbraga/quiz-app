import type { FastifyInstance } from 'fastify';
import type { Database } from './database.ts';

interface Quiz {
  id: number;
  title: string;
  icon: string;
  color: string;
  /** The quiz's own picture, drawn instead of the icon. */
  svg: string | null;
  pointsPerQuestion: number;
  durationInMinutes: number;
  /** Average of all users, from 1 to 5. null while nobody rated the quiz. */
  averageRating: number | null;
  questions: {
    id: number;
    question: string;
    imageUrl: string | null;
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
    z.svg,
    z.points_per_question AS "pointsPerQuestion",
    z.duration_in_minutes AS "durationInMinutes",
    (SELECT round(avg(rating), 1)::float8 FROM ratings WHERE quiz_id = z.id) AS "averageRating",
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

export function registerQuizRoutes(app: FastifyInstance, db: Database) {
  app.get('/api/quizzes', () => db.query<Quiz>(LIST_QUIZZES));
}
