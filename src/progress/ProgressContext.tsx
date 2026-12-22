import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuizAnswers } from '../navigation/types';
import type { Correction, Quiz } from '../api/quizzes';
import { useQuizzes } from '../quizzes/QuizzesContext';

/** A quiz that was started but not finished yet. */
export interface QuizAttempt {
  answers: QuizAnswers;
  currentIndex: number;
  elapsedSeconds: number;
  updatedAt: number;
}

export interface QuizResult extends Correction {
  quizId: number;
  answers: QuizAnswers;
  elapsedSeconds: number;
  finishedAt: number;
}

interface ProgressData {
  /** Unfinished attempts by quiz id. */
  attempts: Record<string, QuizAttempt>;
  /** Finished quizzes, newest first. */
  results: QuizResult[];
  /** The user's rating (1 to 5) by quiz id. */
  ratings: Record<string, number>;
}

interface ProgressContextValue extends ProgressData {
  saveAttempt: (quizId: number, attempt: Omit<QuizAttempt, 'updatedAt'>) => void;
  discardAttempt: (quizId: number) => void;
  finishQuiz: (result: QuizResult) => void;
  rateQuiz: (quizId: number, rating: number) => void;
  clearProgress: () => void;
}

/** Used before the accounts existed. */
const LEGACY_STORAGE_KEY = '@quiz-app/progress';
const getStorageKey = (userId: number) => `${LEGACY_STORAGE_KEY}/${userId}`;
const MAX_RESULTS = 50;
const emptyData: ProgressData = { attempts: {}, results: [], ratings: {} };

const ProgressContext = createContext<ProgressContextValue | null>(null);

const withoutAttempt = (attempts: ProgressData['attempts'], quizId: number) => {
  const { [quizId]: _removed, ...others } = attempts;
  return others;
};

/** Drops attempts that no longer match their quiz, e.g. after its questions or duration changed. */
const keepValidAttempts = (attempts: ProgressData['attempts'], quizzes: Quiz[]) =>
  Object.fromEntries(
    Object.entries(attempts).filter(([quizId, attempt]) => {
      const quiz = quizzes.find(({ id }) => id === Number(quizId));
      return (
        quiz !== undefined &&
        attempt?.answers?.length === quiz.questions.length &&
        quiz.questions.every(({ options }, index) =>
          attempt.answers[index] === null || options.some(({ id }) => id === attempt.answers[index])
        ) &&
        attempt.elapsedSeconds <= quiz.durationInMinutes * 60
      );
    })
  );

/** Drops results saved before the API existed, which cannot be reviewed. */
const keepValidResults = (results: unknown): QuizResult[] =>
  Array.isArray(results) ? results.filter((result) => Array.isArray(result?.correctOptionIds)) : [];

/** Gives the progress saved before the accounts existed to the first user who logs in on the device. */
async function adoptLegacyProgress(storageKey: string) {
  const legacy = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacy) {
    await AsyncStorage.setItem(storageKey, legacy);
    await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
  }
  return legacy;
}

async function loadProgress(storageKey: string, quizzes: Quiz[]): Promise<ProgressData> {
  try {
    const saved = (await AsyncStorage.getItem(storageKey)) ?? (await adoptLegacyProgress(storageKey));
    const data = saved ? JSON.parse(saved) : null;
    return {
      attempts: keepValidAttempts(data?.attempts ?? {}, quizzes),
      results: keepValidResults(data?.results),
      ratings: data?.ratings ?? {},
    };
  } catch (error) {
    console.warn('Could not load the progress', error);
    return emptyData;
  }
}

export function ProgressProvider({ userId, children }: { userId: number; children: React.ReactNode }) {
  const storageKey = getStorageKey(userId);
  const quizzes = useQuizzes();
  // null while the saved progress is loading.
  const [data, setData] = useState<ProgressData | null>(null);

  useEffect(() => {
    loadProgress(storageKey, quizzes).then(setData);
  }, [storageKey, quizzes]);

  useEffect(() => {
    if (data) {
      AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch((error) => {
        console.warn('Could not save the progress', error);
      });
    }
  }, [storageKey, data]);

  const update = useCallback((change: (current: ProgressData) => ProgressData) => {
    setData((current) => (current ? change(current) : current));
  }, []);

  const actions = useMemo(() => createActions(update), [update]);
  const value = useMemo(() => (data ? { ...data, ...actions } : null), [data, actions]);

  if (!value) {
    return null;
  }

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

const createActions = (update: (change: (current: ProgressData) => ProgressData) => void) => ({
  saveAttempt: (quizId: number, attempt: Omit<QuizAttempt, 'updatedAt'>) =>
    update((current) => ({
      ...current,
      attempts: { ...current.attempts, [quizId]: { ...attempt, updatedAt: Date.now() } },
    })),
  discardAttempt: (quizId: number) =>
    update((current) => ({ ...current, attempts: withoutAttempt(current.attempts, quizId) })),
  finishQuiz: (result: QuizResult) =>
    update((current) => ({
      ...current,
      attempts: withoutAttempt(current.attempts, result.quizId),
      results: [result, ...current.results].slice(0, MAX_RESULTS),
    })),
  rateQuiz: (quizId: number, rating: number) =>
    update((current) => ({ ...current, ratings: { ...current.ratings, [quizId]: rating } })),
  clearProgress: () => update(() => emptyData),
});

export function useProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return progress;
}
