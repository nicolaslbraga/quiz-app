import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchQuizzes, type Quiz } from '../api/quizzes';
import LoadStatus from '../components/LoadStatus';

const QuizzesContext = createContext<Quiz[] | null>(null);

export function QuizzesProvider({ children }: { children: React.ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[] | null>(null);
  const [hasError, setHasError] = useState(false);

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

  if (quizzes) {
    return <QuizzesContext.Provider value={quizzes}>{children}</QuizzesContext.Provider>;
  }

  return (
    <LoadStatus errorTitle={hasError ? 'Não foi possível carregar os quizzes' : undefined} onRetry={load} />
  );
}

export function useQuizzes() {
  const quizzes = useContext(QuizzesContext);
  if (!quizzes) {
    throw new Error('useQuizzes must be used inside QuizzesProvider');
  }
  return quizzes;
}
