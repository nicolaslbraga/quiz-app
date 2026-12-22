export type RootStackParamList = {
  Home: undefined;
  Details: { cardId: number };
  Quiz: { quizId: number };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}
