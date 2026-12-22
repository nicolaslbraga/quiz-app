import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import CircularProgress from '../../components/progress/CircularProgress';
import QuestionReview from './components/QuestionReview';
import { formatTime } from '../../utils/formatTime';
import Quizzes from '../../../data/Quizzes.json';

const getMessage = (percentage: number) => {
  if (percentage >= 80) return 'Great job!';
  if (percentage >= 50) return 'Good result!';
  return 'Keep practicing!';
};

const Result = ({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Result'>) => {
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
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.quizTitle}>{quiz.title}</Text>

        <View style={styles.summary}>
          <CircularProgress progress={percentage} />
          <View style={styles.summaryText}>
            <Text style={styles.message}>{getMessage(percentage)}</Text>
            <Text style={styles.detail}>{`${correctCount} of ${total} correct`}</Text>
            <Text style={styles.detail}>{`${correctCount * quiz.pointsPerQuestion} points`}</Text>
            <Text style={styles.detail}>{`Time: ${formatTime(elapsedSeconds)}`}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Review your answers</Text>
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
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.popTo('Home')}>
            <Text style={styles.primaryText}>Back to home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.replace('Quiz', { quizId })}>
            <Text style={styles.secondaryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: '10%',
    backgroundColor: '#FFFFFF',
  },
  quizTitle: {
    marginBottom: 16,
    color: '#333333',
    fontSize: 16,
    fontFamily: 'Montserrat_600SemiBold',
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#E1F1F2',
  },
  summaryText: {
    flex: 1,
    gap: 4,
  },
  message: {
    marginBottom: 4,
    color: '#4E5C66',
    fontSize: 16,
    fontFamily: 'Montserrat_700Bold',
  },
  detail: {
    color: '#4E5C66',
    fontSize: 14,
    fontFamily: 'Nunito_400Regular',
  },
  sectionTitle: {
    marginTop: 32,
    marginBottom: 16,
    color: '#999999',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
  },
  buttons: {
    gap: 8,
    marginTop: 16,
    marginBottom: '12%',
  },
  primaryButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 10,
    backgroundColor: '#21BDCA',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: '#21BDCA',
    borderRadius: 10,
  },
  secondaryText: {
    color: '#21BDCA',
    fontSize: 14,
    fontFamily: 'Montserrat_600SemiBold',
  },
});

export default Result;
