import { useCallback } from 'react';
import { ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useRefreshQuizzes } from '../../quizzes/QuizzesContext';
import Screen from '../../components/Screen';
import Header from './components/Header';
import ScoreSummary from './components/ScoreSummary';
import RecentQuiz from './components/RecentQuiz';
import QuizList from './components/QuizList';

const Home = () => {
  const refreshQuizzes = useRefreshQuizzes();

  // Brings new quizzes and ratings without having to restart the app.
  useFocusEffect(useCallback(() => refreshQuizzes(), [refreshQuizzes]));

  return (
    <Screen>
      <Header />
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScoreSummary />
        <RecentQuiz />
        <QuizList />
      </ScrollView>
    </Screen>
  );
}

export default Home;
