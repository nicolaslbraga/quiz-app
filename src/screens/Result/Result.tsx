import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import Screen from '../../components/Screen';
import CircularProgress from '../../components/progress/CircularProgress';
import QuestionReview from './components/QuestionReview';
import { formatTime } from '../../utils/formatTime';
import Quizzes from '../../../data/Quizzes.json';
import { useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const getMessage = (percentage: number) => {
  if (percentage >= 80) return 'Mandou muito bem!';
  if (percentage >= 50) return 'Bom resultado!';
  return 'Continue praticando!';
};

const Result = ({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Result'>) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { quizId, answers, elapsedSeconds } = route.params;
  const quiz = Quizzes.find(({ id }) => id === quizId);
  if (!quiz) {
    return null;
  }

  const total = quiz.questions.length;
  const correctCount = quiz.questions.filter(({ options }, index) =>
    options.some((option) => option.isCorrect && option.id === answers[index])
  ).length;
  const percentage = Math.round((correctCount / total) * 100);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <Text style={styles.quizTitle}>{quiz.title}</Text>

        <View style={styles.summary}>
          <CircularProgress progress={percentage} />
          <View style={styles.summaryText}>
            <Text style={styles.message}>{getMessage(percentage)}</Text>
            <Text style={styles.detail}>{`${correctCount} de ${total} corretas`}</Text>
            <Text style={styles.detail}>{`${correctCount * quiz.pointsPerQuestion} pontos`}</Text>
            <Text style={styles.detail}>{`Tempo: ${formatTime(elapsedSeconds)}`}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Revise suas respostas</Text>
        {quiz.questions.map((question, index) => (
          <QuestionReview
            key={index}
            number={index + 1}
            question={question.question}
            options={question.options}
            selectedOption={answers[index]}
          />
        ))}

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.popTo('Tabs')}>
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
  quizTitle: {
    marginBottom: 16,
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
