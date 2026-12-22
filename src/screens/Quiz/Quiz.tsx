import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, type ScrollViewInstance } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { QuizAnswers, RootStackParamList } from '../../navigation/types';
import Header from './components/Header';
import ProgressBar from '../../components/progress/ProgressBar';
import QuestionNavigator from './components/QuestionNavigator';
import QuizQuestion from './components/QuizQuestion';
import QuizButtons from './components/QuizButtons';
import FinishModal from './components/FinishModal';
import Quizzes from '../../../data/Quizzes.json'

type QuizProps = NativeStackScreenProps<RootStackParamList, 'Quiz'>;
type QuizData = (typeof Quizzes)[number];

const Quiz = ({ route, navigation }: QuizProps) => {
  const quiz = Quizzes.find(({ id }) => id === route.params.quizId);
  if (!quiz) {
    return null;
  }

  return <QuizForm quiz={quiz} navigation={navigation} />;
};

const QuizForm = ({ quiz, navigation }: { quiz: QuizData; navigation: QuizProps['navigation'] }) => {
  const { questions } = quiz;
  const totalSeconds = quiz.durationInMinutes * 60;

  const [answers, setAnswers] = useState<QuizAnswers>(() => questions.map(() => null));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFinishModalVisible, setFinishModalVisible] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const currentQuestion = questions[currentIndex];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const isTimeOver = elapsedSeconds >= totalSeconds;

  // Measured from the start time, so it stays right if the app goes to the background.
  useEffect(() => {
    const startedAt = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSeconds(Math.min(elapsed, totalSeconds));
    }, 1000);

    return () => clearInterval(interval);
  }, [totalSeconds]);

  const finishQuiz = useCallback(() => {
    setFinishModalVisible(false);
    navigation.replace('Result', { quizId: quiz.id, answers, elapsedSeconds });
  }, [navigation, quiz.id, answers, elapsedSeconds]);

  useEffect(() => {
    if (isTimeOver) {
      finishQuiz();
    }
  }, [isTimeOver]);

  const goToQuestion = (index: number) => {
    setCurrentIndex(index);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleOptionPress = (optionId: number) => {
    setAnswers((previous) => previous.map((answer, index) => (index === currentIndex ? optionId : answer)));
  };

  return (
    <View style={styles.container}>
      <Header title={quiz.title} remainingSeconds={totalSeconds - elapsedSeconds} />

      <ScrollView ref={scrollRef} style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.progress}>
          <ProgressBar progress={(answeredCount / questions.length) * 100} color="#21BDCA" />
          <Text style={styles.textProgress}>
            {`${answeredCount} of ${questions.length} answered`}
          </Text>
          <QuestionNavigator answers={answers} currentIndex={currentIndex} onSelect={goToQuestion} />
        </View>

        <QuizQuestion
          question={currentQuestion.question}
          imageUrl={currentQuestion.imageUrl}
          options={currentQuestion.options}
          selectedOption={answers[currentIndex]}
          handleOptionPress={handleOptionPress}
        />
      </ScrollView>

      <QuizButtons
        isFirst={currentIndex === 0}
        isLast={currentIndex === questions.length - 1}
        onPrevious={() => goToQuestion(currentIndex - 1)}
        onNext={() => goToQuestion(currentIndex + 1)}
        onFinish={() => setFinishModalVisible(true)}
      />

      <FinishModal
        isVisible={isFinishModalVisible}
        unansweredCount={questions.length - answeredCount}
        onCancel={() => setFinishModalVisible(false)}
        onConfirm={finishQuiz}
      />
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
  content: {
    flex: 1,
  },
  progress: {
    marginTop: 8,
    gap: 12,
  },
  textProgress: {
    color: '#999999',
    fontSize: 14,
    fontFamily: 'Nunito_400Regular',
  },
});

export default Quiz;
