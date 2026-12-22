import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import Screen from '../../components/Screen';
import CircularProgress from '../../components/progress/CircularProgress';
import QuizRating from './components/QuizRating';
import QuestionReview from './components/QuestionReview';
import { getScoreMessage, toPercentage } from '../../utils/score';
import ArrowBack from '../../assets/icons/ArrowBack';
import { formatTime } from '../../utils/formatTime';
import { useQuizzes } from '../../quizzes/QuizzesContext';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const Result = ({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Result'>) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const quizzes = useQuizzes();
  const { quizId, answers, elapsedSeconds, correctCount, total, correctOptionIds } = route.params.result;
  const quiz = quizzes.find(({ id }) => id === quizId);
  if (!quiz) {
    return null;
  }

  // An admin may have changed the questions after this result.
  const canReview =
    quiz.questions.length === total &&
    quiz.questions.every(({ options }, index) => options.some(({ id }) => id === correctOptionIds[index]));
  const percentage = toPercentage(correctCount, total);

  return (
    <Screen>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Voltar">
          <ArrowBack />
        </TouchableOpacity>
        <Text style={styles.quizTitle}>{quiz.title}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={styles.summary}>
          <CircularProgress progress={percentage} />
          <View style={styles.summaryText}>
            <Text style={styles.message}>{getScoreMessage(percentage)}</Text>
            <Text style={styles.detail}>{`${correctCount} de ${total} corretas`}</Text>
            <Text style={styles.detail}>{`${correctCount * quiz.pointsPerQuestion} pontos`}</Text>
            <Text style={styles.detail}>{`Tempo: ${formatTime(elapsedSeconds)}`}</Text>
          </View>
        </View>

        <QuizRating quizId={quizId} />

        <Text style={styles.sectionTitle}>Revise suas respostas</Text>
        {!canReview && (
          <Text style={styles.changed}>Este quiz mudou depois da sua resposta, então a revisão não está mais disponível.</Text>
        )}
        {canReview && quiz.questions.map((question, index) => (
          <QuestionReview
            key={index}
            number={index + 1}
            question={question.question}
            options={question.options}
            selectedOption={answers[index]}
            correctOption={correctOptionIds[index]}
          />
        ))}

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.popTo('Tabs', { screen: 'Home' })}>
            <Text style={styles.primaryText}>Voltar ao início</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.replace('Quiz', { quizId })}>
            <Text style={styles.secondaryText}>Tentar de novo</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  changed: {
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  quizTitle: {
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.semiBold,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    padding: 16,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
  },
  summaryText: {
    flex: 1,
    gap: 4,
  },
  message: {
    marginBottom: 4,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  detail: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  sectionTitle: {
    marginTop: 32,
    marginBottom: 16,
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  buttons: {
    gap: 8,
    marginTop: 16,
  },
  primaryButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  primaryText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
  },
  secondaryText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: fonts.semiBold,
  },
});

export default Result;
