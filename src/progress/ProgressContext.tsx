import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import * as progressApi from '../api/progress';
import type { Progress, QuizAttempt, QuizResult } from '../api/progress';
import type { Quiz } from '../api/quizzes';
import LoadStatus from '../components/LoadStatus';
import type { QuizAnswers } from '../navigation/types';
import { useQuizzes, useRefreshQuizzes } from '../quizzes/QuizzesContext';
import { createAttemptSync } from './attemptSync';

interface ProgressContextValue extends Progress {
  saveAttempt: (quizId: number, attempt: Omit<QuizAttempt, 'updatedAt'>) => void;
  discardAttempt: (quizId: number) => void;
  /** Sends the answers and returns the correction. Throws when it fails, keeping the attempt. */
  finishQuiz: (quizId: number, answers: QuizAnswers, elapsedSeconds: number) => Promise<QuizResult>;
  /** Throws when it fails, going back to the previous rating. */
  rateQuiz: (quizId: number, rating: number) => Promise<void>;
  clearProgress: () => Promise<void>;
}

const MAX_RESULTS = 50;
const emptyProgress: Progress = { attempts: {}, results: [], ratings: {} };

const ProgressContext = createContext<ProgressContextValue | null>(null);

const without = <Value,>(values: Record<string, Value>, quizId: number) => {
  const { [quizId]: _removed, ...others } = values;
  return others;
};

/** Drops attempts that no longer match their quiz, e.g. after its questions or duration changed. */
const keepValidAttempts = (attempts: Progress['attempts'], quizzes: Quiz[]) =>
  Object.fromEntries(
    Object.entries(attempts).filter(([quizId, attempt]) => {
      const quiz = quizzes.find(({ id }) => id === Number(quizId));
      return (
        quiz !== undefined &&
        attempt.answers.length === quiz.questions.length &&
        quiz.questions.every(({ options }, index) =>
          attempt.answers[index] === null || options.some(({ id }) => id === attempt.answers[index])
        ) &&
        attempt.elapsedSeconds <= quiz.durationInMinutes * 60
      );
    })
  );

/** Must have the user id as key, so another login starts from zero. */
export function ProgressProvider({ userId, children }: { userId: number; children: React.ReactNode }) {
  const quizzes = useQuizzes();
  const refreshQuizzes = useRefreshQuizzes();
  const [sync] = useState(() => createAttemptSync(userId));
  // null while the progress is loading.
  const [progress, setProgress] = useState<Progress | null>(null);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(() => {
    setHasError(false);
    Promise.all([progressApi.fetchProgress(), sync.load()])
      .then(([saved]) => {
        setProgress({ ...saved, attempts: sync.applyPending(saved.attempts) });
        sync.flush();
      })
      .catch((error) => {
        console.warn('Could not load the progress', error);
        setHasError(true);
      });
  }, [sync]);

  useEffect(() => {
    load();
    return sync.stop;
  }, [load, sync]);

  // Coming back to the app is a good moment to send what failed before.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        sync.flush();
      }
    });
    return () => subscription.remove();
  }, [sync]);

  const actions = useMemo(() => {
    const update = (change: (current: Progress) => Progress) =>
      setProgress((current) => (current ? change(current) : current));

    return {
      saveAttempt: (quizId: number, newAttempt: Omit<QuizAttempt, 'updatedAt'>) => {
        const attempt = { ...newAttempt, updatedAt: Date.now() };
        update((current) => ({ ...current, attempts: { ...current.attempts, [quizId]: attempt } }));
        sync.change(quizId, attempt);
      },
      discardAttempt: (quizId: number) => {
        update((current) => ({ ...current, attempts: without(current.attempts, quizId) }));
        sync.change(quizId, null);
      },
      finishQuiz: async (quizId: number, answers: QuizAnswers, elapsedSeconds: number) => {
        const result = await sync.submit(quizId, answers, elapsedSeconds);
        update((current) => ({
          ...current,
          attempts: without(current.attempts, quizId),
          results: [result, ...current.results].slice(0, MAX_RESULTS),
        }));
        return result;
      },
      clearProgress: async () => {
        await sync.clear();
        setProgress(emptyProgress);
        refreshQuizzes();
      },
    };
  }, [sync, refreshQuizzes]);

  const previousRatings = progress?.ratings;
  const rateQuiz = useCallback(
    async (quizId: number, rating: number) => {
      const setRating = (newRating?: number) =>
        setProgress((current) => {
          if (!current) {
            return current;
          }
          const others = without(current.ratings, quizId);
          return { ...current, ratings: newRating === undefined ? others : { ...others, [quizId]: newRating } };
        });

      setRating(rating);
      try {
        await progressApi.rateQuiz(quizId, rating);
      } catch (error) {
        setRating(previousRatings?.[quizId]);
        throw error;
      }
      // The average of the quiz changed too.
      refreshQuizzes();
    },
    [previousRatings, refreshQuizzes]
  );

  const value = useMemo(
    () =>
      progress && { ...progress, attempts: keepValidAttempts(progress.attempts, quizzes), ...actions, rateQuiz },
    [progress, quizzes, actions, rateQuiz]
  );

  if (!value) {
    return <LoadStatus errorTitle={hasError ? 'Não foi possível carregar seu progresso' : undefined} onRetry={load} />;
  }

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return progress;
}
