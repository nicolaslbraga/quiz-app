import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuizzes } from '../../../quizzes/QuizzesContext';
import PopularCard from '../../../components/cards/PopularCard';
import { useProgress } from '../../../progress/ProgressContext';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const QuizList = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const { ratings } = useProgress();
  const quizzes = useQuizzes();

  return (
    <View style={styles.quizList}>
      <Text style={styles.titleQuizList}>Todos os quizzes</Text>
      {quizzes.map((quiz) => (
        <PopularCard
          key={quiz.id}
          title={quiz.title}
          icon={quiz.icon}
          color={quiz.color}
          rating={ratings[quiz.id]}
          countQuestions={quiz.questions.length}
          onPress={() => navigation.navigate('Details', { cardId: quiz.id })}
        />
      ))}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  quizList: {
    paddingVertical: 24,
  },
  titleQuizList: {
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default QuizList;
