import React, { useEffect, useRef, useState } from 'react';
import { AppState, View, Text, StyleSheet, ScrollView, type ScrollViewInstance } from 'react-native';
import { CommonActions, usePreventRemove, type NavigationAction } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { QuizAnswers, RootStackParamList } from '../../navigation/types';
import Screen from '../../components/Screen';
import Header from './components/Header';
import ProgressBar from '../../components/progress/ProgressBar';
import QuestionNavigator from './components/QuestionNavigator';
import QuizQuestion from './components/QuizQuestion';
import QuizButtons from './components/QuizButtons';
import ConfirmModal from '../../components/ConfirmModal';
import { useProgress } from '../../progress/ProgressContext';
import { countAnswered } from '../../utils/score';
import { submitAnswers, type Quiz as QuizData } from '../../api/quizzes';
import { useQuizzes } from '../../quizzes/QuizzesContext';
import { useTheme, useThemedStyles } from '../../theme/ThemeContext';
import type { Colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

type QuizProps = NativeStackScreenProps<RootStackParamList, 'Quiz'>;
/** What the quiz modal is showing. */
type Dialog = 'finish' | 'leave' | 'submitting' | 'error';

const getFinishMessage = (unansweredCount: number) => {
  if (unansweredCount === 0) return 'Você respondeu todas as questões.';
  if (unansweredCount === 1) return 'Falta 1 questão sem resposta. Ela não vai pontuar.';
  return `Faltam ${unansweredCount} questões sem resposta. Elas não vão pontuar.`;
};

const Quiz = ({ route, navigation }: QuizProps) => {
  const quizzes = useQuizzes();
  const quiz = quizzes.find(({ id }) => id === route.params.quizId);
  if (!quiz) {
    return null;
  }

  return <QuizForm quiz={quiz} navigation={navigation} />;
};

const QuizForm = ({ quiz, navigation }: { quiz: QuizData; navigation: QuizProps['navigation'] }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { questions } = quiz;
  const totalSeconds = quiz.durationInMinutes * 60;

  const { attempts, saveAttempt, finishQuiz: saveResult } = useProgress();
  // Read once, to resume from where the user stopped.
  const [savedAttempt] = useState(() => attempts[quiz.id]);

  const [answers, setAnswers] = useState<QuizAnswers>(() => savedAttempt?.answers ?? questions.map(() => null));
  const [currentIndex, setCurrentIndex] = useState(savedAttempt?.currentIndex ?? 0);
  const [elapsedSeconds, setElapsedSeconds] = useState(savedAttempt?.elapsedSeconds ?? 0);
  const [isAppActive, setAppActive] = useState(true);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const leaveActionRef = useRef<NavigationAction | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const isFinishedRef = useRef(false);
  const isLeavingRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = countAnswered(answers);
  const isTimeOver = elapsedSeconds >= totalSeconds;

  // Always points to the current state, so effects can save it at any time.
  const saveRef = useRef(() => { });
  saveRef.current = () => {
    if (answeredCount > 0 && !isFinishedRef.current) {
      saveAttempt(quiz.id, { answers, currentIndex, elapsedSeconds });
    }
  };

  useEffect(() => {
    saveRef.current();
  }, [answers, currentIndex, isAppActive]);

  useEffect(() => () => saveRef.current(), []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  // The clock only runs while the quiz is open, so it can be resumed later.
  useEffect(() => {
    if (!isAppActive || dialog === 'submitting' || isTimeOver) {
      return;
    }

    const startedAt = Date.now() - elapsedSeconds * 1000;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSeconds(Math.min(elapsed, totalSeconds));
    }, 1000);

    return () => clearInterval(interval);
  }, [isAppActive, dialog === 'submitting', isTimeOver, totalSeconds]);

  usePreventRemove(answeredCount > 0, ({ data }) => {
    if (isFinishedRef.current || isLeavingRef.current) {
      navigation.dispatch(data.action);
    } else {
      leaveActionRef.current = data.action;
      setDialog('leave');
    }
  });

  const handleLeave = () => {
    setDialog(null);
    if (leaveActionRef.current) {
      navigation.dispatch(leaveActionRef.current);
    }
  };

  const finishQuiz = async () => {
    setDialog('submitting');

    try {
      const correction = await submitAnswers(quiz.id, answers);
      const result = { ...correction, quizId: quiz.id, answers, elapsedSeconds, finishedAt: Date.now() };
      isFinishedRef.current = true;
      setDialog(null);
      saveResult(result);
      navigation.replace('Result', { result });
    } catch (error) {
      console.warn('Could not submit the answers', error);
      setDialog('error');
    }
  };

  useEffect(() => {
    if (isTimeOver) {
      finishQuiz();
    }
  }, [isTimeOver]);

  const closeDialog = () => setDialog(null);
  // With no time left there is nothing to go back to, so the only way out is leaving the quiz.
  const leaveAfterTimeOver = () => {
    leaveActionRef.current = CommonActions.goBack();
    isLeavingRef.current = true;
    handleLeave();
  };

  const dialogs = {
    finish: {
      title: 'Finalizar o quiz?',
      message: getFinishMessage(questions.length - answeredCount),
      confirmLabel: 'Ver meu resultado',
      cancelLabel: 'Continuar respondendo',
      onConfirm: finishQuiz,
      onCancel: closeDialog,
    },
    leave: {
      title: 'Sair do quiz?',
      message: 'Suas respostas ficam salvas e o tempo é pausado. Você pode continuar depois.',
      confirmLabel: 'Sair',
      cancelLabel: 'Continuar respondendo',
      onConfirm: handleLeave,
      onCancel: closeDialog,
    },
    submitting: {
      title: isTimeOver ? 'O tempo acabou' : 'Quase lá',
      message: 'Corrigindo suas respostas...',
      confirmLabel: '',
      cancelLabel: '',
      isLoading: true,
      onConfirm: closeDialog,
      onCancel: closeDialog,
    },
    error: {
      title: 'Não foi possível enviar',
      message: 'Suas respostas estão salvas. Confira sua conexão e tente de novo.',
      confirmLabel: 'Tentar de novo',
      cancelLabel: isTimeOver ? 'Sair do quiz' : 'Continuar respondendo',
      onConfirm: finishQuiz,
      onCancel: isTimeOver ? leaveAfterTimeOver : closeDialog,
    },
  };

  const goToQuestion = (index: number) => {
    setCurrentIndex(index);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleOptionPress = (optionId: number) => {
    setAnswers((previous) => previous.map((answer, index) => (index === currentIndex ? optionId : answer)));
  };

  return (
    <Screen>
      <Header title={quiz.title} remainingSeconds={totalSeconds - elapsedSeconds} />

      <ScrollView ref={scrollRef} style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.progress}>
          <ProgressBar progress={(answeredCount / questions.length) * 100} color={colors.primary} />
          <Text style={styles.textProgress}>
            {`${answeredCount} de ${questions.length} respondidas`}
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
        onFinish={() => setDialog('finish')}
      />

      <ConfirmModal isVisible={dialog !== null} {...dialogs[dialog ?? 'finish']} />
    </Screen>
  );
};

const createStyles = (colors: Colors) => StyleSheet.create({
  content: {
    flex: 1,
  },
  progress: {
    marginTop: 8,
    gap: 12,
  },
  textProgress: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
});

export default Quiz;
