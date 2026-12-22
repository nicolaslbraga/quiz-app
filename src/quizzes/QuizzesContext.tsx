import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchQuizzes, type Quiz } from '../api/quizzes';
import LoadStatus from '../components/LoadStatus';

interface QuizzesContextValue {
  quizzes: Quiz[];
  refresh: () => void;
}

const QuizzesContext = createContext<QuizzesContextValue | null>(null);

export function QuizzesProvider({ children }: { children: React.ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  const [hasError, setHasError] = useState(false);

  // When it fails after the first time, the quizzes already loaded stay on the screen.
  const load = useCallback(() => {
    setHasError(false);
    fetchQuizzes()
      .then(setQuizzes)
      .catch((error) => {
        console.warn('Could not load the quizzes', error);
        setHasError(true);
      });
  }, []);

  useEffect(load, [load]);

  const value = useMemo(() => quizzes && { quizzes, refresh: load }, [quizzes, load]);

  if (value) {
    return <QuizzesContext.Provider value={value}>{children}</QuizzesContext.Provider>;
  }

  return (
    <LoadStatus errorTitle={hasError ? 'Não foi possível carregar os quizzes' : undefined} onRetry={load} />
  );
}

function useQuizzesContext() {
  const context = useContext(QuizzesContext);
  if (!context) {
    throw new Error('useQuizzes must be used inside QuizzesProvider');
  }
  return context;
}

export const useQuizzes = () => useQuizzesContext().quizzes;

/** Loads the quizzes again without hiding the current ones. */
export const useRefreshQuizzes = () => useQuizzesContext().refresh;
