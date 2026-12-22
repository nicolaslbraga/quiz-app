import { ScrollView } from 'react-native';
import Screen from '../../components/Screen';
import Header from './components/Header';
import GoodResult from './components/GoodResult';
import RecentQuiz from './components/RecentQuiz';
import PopularQuiz from './components/PopularQuiz';

const Home = () => {
  return (
    <Screen>
      <Header />
      <ScrollView showsVerticalScrollIndicator={false}>
        <GoodResult />
        <RecentQuiz />
        <PopularQuiz />
      </ScrollView>
    </Screen>
  );
}

export default Home;
