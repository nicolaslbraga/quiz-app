import { request } from './client';

export interface QuizOption {
  id: number;
  option: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  imageUrl: string | null;
  options: QuizOption[];
}

export interface Quiz {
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
  questions: QuizQuestion[];
}

export const fetchQuizzes = () => request<Quiz[]>('/quizzes');
