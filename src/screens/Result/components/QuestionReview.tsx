import { View, Text, StyleSheet } from 'react-native';

interface QuestionReviewProps {
  number: number;
  question: string;
  options: { id: number; option: string; isCorrect: boolean }[];
  selectedOption: number | null;
}

const QuestionReview: React.FC<QuestionReviewProps> = ({ number, question, options, selectedOption }) => {
  const selected = options.find(({ id }) => id === selectedOption);
  const correct = options.find(({ isCorrect }) => isCorrect);
  const isRight = selected?.isCorrect ?? false;
  const status = isRight ? 'Correct' : selected ? 'Wrong' : 'Not answered';

  return (
    <View style={[styles.card, isRight ? styles.rightCard : styles.wrongCard]}>
      <Text style={[styles.status, isRight ? styles.rightText : styles.wrongText]}>{status}</Text>
      <Text style={styles.question}>{`${number}. ${question}`}</Text>

      {selected && <Text style={styles.answer}>{`Your answer: ${selected.option}`}</Text>}
      {!isRight && correct && (
        <Text style={[styles.answer, styles.correctAnswer]}>{`Correct answer: ${correct.option}`}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderRadius: 10,
    backgroundColor: '#FAFAFD',
  },
  rightCard: {
    borderLeftColor: '#219653',
  },
  wrongCard: {
    borderLeftColor: '#FF6967',
  },
  status: {
    marginBottom: 4,
    fontSize: 12,
    fontFamily: 'Montserrat_600SemiBold',
  },
  rightText: {
    color: '#1B7A43',
  },
  wrongText: {
    color: '#C93735',
  },
  question: {
    marginBottom: 8,
    color: '#333333',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Montserrat_600SemiBold',
  },
  answer: {
    color: '#666666',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Nunito_400Regular',
  },
  correctAnswer: {
    color: '#1B7A43',
  },
});

export default QuestionReview;
