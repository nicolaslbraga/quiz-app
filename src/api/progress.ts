import type { QuizAnswers } from '../navigation/types';
import { request } from './client';

/** A quiz that was started but not finished yet. */
export interface QuizAttempt {
  answers: QuizAnswers;
  currentIndex: number;
  elapsedSeconds: number;
  updatedAt: number;
}

/** The API only reveals the correct options here, after the answers are submitted. */
export interface QuizResult {
  quizId: number;
  answers: QuizAnswers;
  /** Id of the correct option of each question, in question order. */
  correctOptionIds: number[];
  correctCount: number;
  total: number;
  elapsedSeconds: number;
  finishedAt: number;
}

export interface Progress {
  /** Unfinished attempts by quiz id. */
  attempts: Record<string, QuizAttempt>;
  /** Finished quizzes, newest first. */
  results: QuizResult[];
  /** The user's rating (1 to 5) by quiz id. */
  ratings: Record<string, number>;
}

export const fetchProgress = () => request<Progress>('/progress');

export const clearProgress = () => request<void>('/progress', { method: 'DELETE' });

export const saveAttempt = (quizId: number, { answers, currentIndex, elapsedSeconds }: QuizAttempt) =>
  request<void>(`/quizzes/${quizId}/attempt`, { method: 'PUT', body: { answers, currentIndex, elapsedSeconds } });

export const discardAttempt = (quizId: number) => request<void>(`/quizzes/${quizId}/attempt`, { method: 'DELETE' });

export const submitAnswers = (quizId: number, answers: QuizAnswers, elapsedSeconds: number) =>
  request<QuizResult>(`/quizzes/${quizId}/submissions`, { method: 'POST', body: { answers, elapsedSeconds } });

export const rateQuiz = (quizId: number, rating: number) =>
  request<void>(`/quizzes/${quizId}/rating`, { method: 'PUT', body: { rating } });
