import type { QuizAnswers } from '../navigation/types';
import { request } from './client';

export interface QuizOption {
  id: number;
  option: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  imageUrl: string;
  options: QuizOption[];
}

export interface Quiz {
  id: number;
  title: string;
  icon: string;
  color: string;
  pointsPerQuestion: number;
  durationInMinutes: number;
  questions: QuizQuestion[];
}

/** The API only reveals the correct options after the answers are submitted. */
export interface Correction {
  correctCount: number;
  total: number;
  /** Id of the correct option of each question, in question order. */
  correctOptionIds: number[];
}

export const fetchQuizzes = () => request<Quiz[]>('/quizzes');

export const submitAnswers = (quizId: number, answers: QuizAnswers) =>
  request<Correction>(`/quizzes/${quizId}/submissions`, { method: 'POST', body: { answers } });
