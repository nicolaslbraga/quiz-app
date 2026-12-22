import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import PopularCard from '../../components/cards/PopularCard';
import { useQuizzes } from '../../quizzes/QuizzesContext';
import Screen from '../../components/Screen';
import Header from './components/Header';
import BriefQuiz from './components/BriefQuiz';
import TextInfor from './components/TextInfor';

type DetailsScreenProps = NativeStackScreenProps<RootStackParamList, 'Details'>;

const Details: React.FC<DetailsScreenProps> = ({ route }) => {
  const insets = useSafeAreaInsets();
  const quizzes = useQuizzes();
  const { cardId } = route.params;
  const selectedCard = quizzes.find((card) => card.id === cardId);
  if (!selectedCard) {
    return null;
  }

  return (
    <Screen>
      <Header />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <PopularCard
          title={selectedCard.title}
          icon={selectedCard.icon}
          svg={selectedCard.svg}
          color={selectedCard.color}
          averageRating={selectedCard.averageRating}
          countQuestions={selectedCard.questions.length}
          onPress={() => { }}
        />
        <BriefQuiz pointsPerQuestion={selectedCard.pointsPerQuestion} durationInMinutes={selectedCard.durationInMinutes} countQuestions={selectedCard.questions.length} />
        <TextInfor pointsPerQuestion={selectedCard.pointsPerQuestion} quizId={selectedCard.id} />
      </ScrollView>
    </Screen>
  );
};

export default Details;
