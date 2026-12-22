import type { NavigatorScreenParams } from '@react-navigation/native';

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
  Result: { quizId: number; answers: QuizAnswers; elapsedSeconds: number };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
