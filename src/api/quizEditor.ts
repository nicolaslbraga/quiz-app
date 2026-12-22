import { request } from './client';

/** Without an id, the option or question is new. */
export interface EditableOption {
  id?: number;
  option: string;
  isCorrect: boolean;
}

export interface EditableQuestion {
  id?: number;
  question: string;
  imageUrl: string | null;
  options: EditableOption[];
}

export interface EditableQuiz {
  title: string;
  icon: string;
  color: string;
  /** The quiz's own picture, drawn instead of the icon. */
  svg: string | null;
  pointsPerQuestion: number;
  durationInMinutes: number;
  questions: EditableQuestion[];
}

export const fetchEditableQuiz = (quizId: number) => request<EditableQuiz>(`/admin/quizzes/${quizId}`);

/** Returns the picture as it will be saved. Throws when it cannot be used. */
export const cleanSvg = (svg: string) => request<{ svg: string }>('/admin/svg', { method: 'POST', body: { svg } });

export const createQuiz = (quiz: EditableQuiz) =>
  request<{ id: number }>('/admin/quizzes', { method: 'POST', body: quiz });

export const updateQuiz = (quizId: number, quiz: EditableQuiz) =>
  request<void>(`/admin/quizzes/${quizId}`, { method: 'PUT', body: quiz });

export const deleteQuiz = (quizId: number) => request<void>(`/admin/quizzes/${quizId}`, { method: 'DELETE' });
