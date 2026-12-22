import { ScrollView } from 'react-native';
import Screen from '../../components/Screen';
import Header from './components/Header';
import ScoreSummary from './components/ScoreSummary';
import RecentQuiz from './components/RecentQuiz';
import QuizList from './components/QuizList';

const Home = () => {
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
