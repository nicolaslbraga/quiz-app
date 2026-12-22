import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Database } from './database.ts';

const SEED_FILE = path.join(import.meta.dirname, '../seed/quizzes.json');

interface SeedQuiz {
  title: string;
  icon: string;
  color: string;
  pointsPerQuestion: number;
  durationInMinutes: number;
  questions: {
    question: string;
    imageUrl: string;
    options: { option: string; isCorrect: boolean }[];
  }[];
}

/** Adds the initial quizzes, only when the database has none. */
export async function seed(db: Database) {
  const [existing] = await db.query('SELECT id FROM quizzes LIMIT 1');
  if (existing) {
    return;
  }

  const quizzes: SeedQuiz[] = JSON.parse(await readFile(SEED_FILE, 'utf8'));
  await db.transaction(async (tx) => {
    for (const quiz of quizzes) {
      const [{ id: quizId }] = await tx.query<{ id: number }>(
        `INSERT INTO quizzes (title, icon, color, points_per_question, duration_in_minutes)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [quiz.title, quiz.icon, quiz.color, quiz.pointsPerQuestion, quiz.durationInMinutes]
      );

      for (const [questionIndex, question] of quiz.questions.entries()) {
        const [{ id: questionId }] = await tx.query<{ id: number }>(
          'INSERT INTO questions (quiz_id, position, question, image_url) VALUES ($1, $2, $3, $4) RETURNING id',
          [quizId, questionIndex + 1, question.question, question.imageUrl]
        );

        for (const [optionIndex, option] of question.options.entries()) {
          await tx.query('INSERT INTO options (question_id, position, option, is_correct) VALUES ($1, $2, $3, $4)', [
            questionId,
            optionIndex + 1,
            option.option,
            option.isCorrect,
          ]);
        }
      }
    }
  });
}
