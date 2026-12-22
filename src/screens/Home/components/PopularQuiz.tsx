import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Quizzes from '../../../../data/Quizzes.json';
import PopularCard from '../../../components/cards/PopularCard';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const popularQuizzes = Quizzes.filter((quiz) => quiz.isPopular);

const PopularQuiz = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();

  return (
    <View style={styles.popularQuiz}>
      <Text style={styles.titlePopularQuiz}>Quizzes populares</Text>
      {popularQuizzes.map((quiz) => (
        <PopularCard
          key={quiz.id}
          title={quiz.title}
          icon={quiz.icon}
          color={quiz.color}
          rate={quiz.rate}
          countQuestions={quiz.questions.length}
          onPress={() => navigation.navigate('Details', { cardId: quiz.id })}
        />
      ))}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  popularQuiz: {
    paddingVertical: 24,
  },
  titlePopularQuiz: {
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default PopularQuiz;
