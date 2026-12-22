import { View, Text, StyleSheet } from 'react-native';
import type { QuizOption } from '../../../api/quizzes';
import { useThemedStyles } from '../../../theme/ThemeContext';
import type { Colors } from '../../../theme/colors';
import { fonts } from '../../../theme/fonts';

interface QuestionReviewProps {
  number: number;
  question: string;
  options: QuizOption[];
  selectedOption: number | null;
  correctOption: number;
}

const QuestionReview: React.FC<QuestionReviewProps> = ({ number, question, options, selectedOption, correctOption }) => {
  const styles = useThemedStyles(createStyles);
  const selected = options.find(({ id }) => id === selectedOption);
  const correct = options.find(({ id }) => id === correctOption);
  const isRight = selectedOption === correctOption;
  const status = isRight ? 'Certa' : selected ? 'Errada' : 'Sem resposta';

  return (
    <View style={[styles.card, isRight ? styles.rightCard : styles.wrongCard]}>
      <Text style={[styles.status, isRight ? styles.rightText : styles.wrongText]}>{status}</Text>
      <Text style={styles.question}>{`${number}. ${question}`}</Text>

      {selected && <Text style={styles.answer}>{`Sua resposta: ${selected.option}`}</Text>}
      {!isRight && correct && (
        <Text style={[styles.answer, styles.correctAnswer]}>{`Resposta certa: ${correct.option}`}</Text>
      )}
    </View>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  card: {
    marginBottom: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
  },
  rightCard: {
    borderLeftColor: colors.correct,
  },
  wrongCard: {
    borderLeftColor: colors.wrong,
  },
  status: {
    marginBottom: 4,
    fontSize: 12,
    fontFamily: fonts.semiBold,
  },
  rightText: {
    color: colors.correct,
  },
  wrongText: {
    color: colors.wrong,
  },
  question: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.semiBold,
  },
  answer: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
  },
  correctAnswer: {
    color: colors.correct,
  },
});

export default QuestionReview;
