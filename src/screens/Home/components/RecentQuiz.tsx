import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import RecentCard from '../../../components/cards/RecentCard';
import { useQuizzes } from '../../../quizzes/QuizzesContext';
import { useProgress } from '../../../progress/ProgressContext';
import { countAnswered, toPercentage } from '../../../utils/score';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

const MAX_RECENT = 2;

const RecentQuiz = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const { attempts, results } = useProgress();
  const quizzes = useQuizzes();

  const recentQuizzes = quizzes.flatMap((quiz) => {
    const total = quiz.questions.length;
    const attempt = attempts[quiz.id];
    if (attempt) {
      const answered = countAnswered(attempt.answers);
      return [{
        quiz,
        lastUsedAt: attempt.updatedAt,
        subTitle: `${answered} de ${total} respondidas`,
        progress: toPercentage(answered, total),
      }];
    }

    const lastResult = results.find(({ quizId }) => quizId === quiz.id);
    if (lastResult) {
      const percentage = toPercentage(lastResult.correctCount, lastResult.total);
      return [{ quiz, lastUsedAt: lastResult.finishedAt, subTitle: `Última nota: ${percentage}%`, progress: percentage }];
    }

    return [];
  })
    .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
    .slice(0, MAX_RECENT);

  if (recentQuizzes.length === 0) {
    return null;
  }

  return (
    <View style={styles.recentQuiz}>
      <Text style={styles.titleRecentQuiz}>Quizzes recentes</Text>
      <View style={styles.cards}>
        {recentQuizzes.map(({ quiz, subTitle, progress }) => (
          <RecentCard
            key={quiz.id}
            title={quiz.title}
            subTitle={subTitle}
            progress={progress}
            icon={quiz.icon}
            svg={quiz.svg}
            color={quiz.color}
            handlePress={() => navigation.navigate('Details', { cardId: quiz.id })}
          />
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  recentQuiz: {
    paddingTop: 24,
  },
  titleRecentQuiz: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  cards: {
    flexDirection: 'row',
    gap: 16,
  },
});

export default RecentQuiz;
