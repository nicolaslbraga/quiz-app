import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';
import Screen from '../../components/Screen';
import PopularCard from '../../components/cards/PopularCard';
import SubmitButton from '../../components/form/SubmitButton';
import { useQuizzes } from '../../quizzes/QuizzesContext';

const Quizzes = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const quizzes = useQuizzes();

  return (
    <Screen>
      <BackHeader title="Quizzes" />
      <SubmitButton label="Novo quiz" onPress={() => navigation.navigate('QuizEditor', {})} />
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <View style={{ paddingBottom: insets.bottom + 24 }}>
          {quizzes.map((quiz) => (
            <PopularCard
              key={quiz.id}
              title={quiz.title}
              icon={quiz.icon}
              svg={quiz.svg}
              color={quiz.color}
              averageRating={quiz.averageRating}
              countQuestions={quiz.questions.length}
              onPress={() => navigation.navigate('QuizEditor', { quizId: quiz.id })}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  list: {
    marginTop: 24,
  },
});

export default Quizzes;
