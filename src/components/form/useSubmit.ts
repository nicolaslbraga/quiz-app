import { useState } from 'react';
import { ApiError } from '../../api/client';

/** Runs the submit, keeping its progress and the message to show when it fails. */
export function useSubmit(submit: () => Promise<void>) {
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      await submit();
    } catch (failure) {
      const isRefused = failure instanceof ApiError && failure.status < 500;
      setError(isRefused ? failure.message : 'Não foi possível conectar. Confira sua conexão e tente de novo.');
    } finally {
      setSubmitting(false);
    }
  };

  return { isSubmitting, error, handleSubmit };
}
