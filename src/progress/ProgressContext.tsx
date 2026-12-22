import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuizAnswers } from '../navigation/types';
import Quizzes from '../../data/Quizzes.json';

/** A quiz that was started but not finished yet. */
export interface QuizAttempt {
  answers: QuizAnswers;
  currentIndex: number;
  elapsedSeconds: number;
  updatedAt: number;
}

export interface QuizResult {
  quizId: number;
  answers: QuizAnswers;
  correctCount: number;
  total: number;
  elapsedSeconds: number;
  finishedAt: number;
}

interface ProgressData {
  /** Unfinished attempts by quiz id. */
  attempts: Record<string, QuizAttempt>;
  /** Finished quizzes, newest first. */
  results: QuizResult[];
}

interface ProgressContextValue extends ProgressData {
  saveAttempt: (quizId: number, attempt: Omit<QuizAttempt, 'updatedAt'>) => void;
  discardAttempt: (quizId: number) => void;
  finishQuiz: (result: Omit<QuizResult, 'finishedAt'>) => void;
  clearProgress: () => void;
}

const STORAGE_KEY = '@quiz-app/progress';
const MAX_RESULTS = 50;
const emptyData: ProgressData = { attempts: {}, results: [] };

const ProgressContext = createContext<ProgressContextValue | null>(null);

const withoutAttempt = (attempts: ProgressData['attempts'], quizId: number) => {
  const { [quizId]: _removed, ...others } = attempts;
  return others;
};

/** Drops attempts that no longer match their quiz, e.g. after questions were added or removed. */
const keepValidAttempts = (attempts: ProgressData['attempts']) =>
  Object.fromEntries(
    Object.entries(attempts).filter(([quizId, attempt]) => {
      const quiz = Quizzes.find(({ id }) => id === Number(quizId));
      return quiz !== undefined && attempt?.answers?.length === quiz.questions.length;
    })
  );

async function loadProgress(): Promise<ProgressData> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    const data = saved ? JSON.parse(saved) : null;
    return { attempts: keepValidAttempts(data?.attempts ?? {}), results: Array.isArray(data?.results) ? data.results : [] };
  } catch (error) {
    console.warn('Could not load the progress', error);
    return emptyData;
  }
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  // null while the saved progress is loading.
  const [data, setData] = useState<ProgressData | null>(null);

  useEffect(() => {
    loadProgress().then(setData);
  }, []);

  useEffect(() => {
    if (data) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((error) => {
        console.warn('Could not save the progress', error);
      });
    }
  }, [data]);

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
  finishQuiz: (result: Omit<QuizResult, 'finishedAt'>) =>
    update((current) => ({
      attempts: withoutAttempt(current.attempts, result.quizId),
      results: [{ ...result, finishedAt: Date.now() }, ...current.results].slice(0, MAX_RESULTS),
    })),
  clearProgress: () => update(() => emptyData),
});

export function useProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return progress;
}
