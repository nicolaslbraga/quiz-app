import type { NavigatorScreenParams } from '@react-navigation/native';
import type { QuizResult } from '../api/progress';

/** Option id chosen for each question, in question order. null = not answered. */
export type QuizAnswers = (number | null)[];

export type TabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Details: { cardId: number };
  Quiz: { quizId: number };
  Result: { result: QuizResult };
  ChangeEmail: undefined;
  ChangePassword: undefined;
  Users: undefined;
  Quizzes: undefined;
  /** Without a quizId, creates a new quiz. */
  QuizEditor: { quizId?: number };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: { email: string };
  ResetPassword: { email: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
