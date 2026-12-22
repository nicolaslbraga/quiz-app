import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../components/Screen';
import { useQuizzes } from '../../quizzes/QuizzesContext';
import { useProgress } from '../../progress/ProgressContext';
import { formatDate } from '../../utils/formatDate';
import { formatTime } from '../../utils/formatTime';
import { toPercentage } from '../../utils/score';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const History = () => {
  const styles = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const { results } = useProgress();
  const quizzes = useQuizzes();

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Histórico</Text>

        {results.length === 0 && (
          <Text style={styles.empty}>Você ainda não finalizou nenhum quiz. Suas notas vão aparecer aqui.</Text>
        )}

        {results.map((result) => {
          const { quizId, elapsedSeconds, correctCount, total, finishedAt } = result;
          const quiz = quizzes.find(({ id }) => id === quizId);
          if (!quiz) {
            return null;
          }

          return (
            <TouchableOpacity
              key={finishedAt}
              style={styles.card}
              onPress={() => navigation.navigate('Result', { result })}
              accessibilityRole="button"
            >
              <View style={styles.cardText}>
                <Text style={styles.quizTitle}>{quiz.title}</Text>
                <Text style={styles.detail}>{`${correctCount} de ${total} corretas · ${formatTime(elapsedSeconds)}`}</Text>
                <Text style={styles.detail}>{formatDate(finishedAt)}</Text>
              </View>
              <Text style={styles.score}>{`${toPercentage(correctCount, total)}%`}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  content: {
    gap: 12,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 12,
    color: colors.text,
    fontSize: 22,
    fontFamily: fonts.bold,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  quizTitle: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  detail: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  score: {
    color: colors.primary,
    fontSize: 18,
    fontFamily: fonts.bold,
  },
});

export default History;
