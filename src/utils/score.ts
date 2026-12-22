import type { QuizAnswers } from '../navigation/types';

export const countAnswered = (answers: QuizAnswers) => answers.filter((answer) => answer !== null).length;

export const toPercentage = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100));

export const getScoreMessage = (percentage: number) => {
  if (percentage >= 80) return 'Mandou muito bem!';
  if (percentage >= 50) return 'Bom resultado!';
  return 'Continue praticando!';
};
