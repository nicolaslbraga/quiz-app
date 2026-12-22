/** Option id chosen for each question, in question order. null = not answered. */
export type QuizAnswers = (number | null)[];

export type RootStackParamList = {
  Home: undefined;
  Details: { cardId: number };
  Quiz: { quizId: number };
  Result: { quizId: number; answers: QuizAnswers; elapsedSeconds: number };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
