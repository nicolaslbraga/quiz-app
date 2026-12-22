import type { QuizAnswers } from '../navigation/types';

interface Question {
  options: { id: number; isCorrect: boolean }[];
}

export const countAnswered = (answers: QuizAnswers) => answers.filter((answer) => answer !== null).length;

export const countCorrect = (questions: Question[], answers: QuizAnswers) =>
  questions.filter(({ options }, index) =>
    options.some((option) => option.isCorrect && option.id === answers[index])
  ).length;

export const toPercentage = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100));

export const getScoreMessage = (percentage: number) => {
  if (percentage >= 80) return 'Mandou muito bem!';
  if (percentage >= 50) return 'Bom resultado!';
  return 'Continue praticando!';
};
