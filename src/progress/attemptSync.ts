import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError } from '../api/client';
import * as progressApi from '../api/progress';
import type { Progress, QuizAttempt } from '../api/progress';

/** Changes not sent yet, by quiz id. null = the attempt was discarded. */
type PendingChanges = Record<string, QuizAttempt | null>;

/** Sending the same change again would be refused again. A new login or waiting solves the other cases. */
const isRefused = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500 && ![401, 429].includes(error.status);

/**
 * Sends the unfinished attempts to the account, one request at a time so they arrive in order.
 * Without a connection, the changes stay on the device until they can be sent.
 */
export function createAttemptSync(userId: number) {
  const storageKey = `@quiz-app/pending-attempts/${userId}`;
  let pending: PendingChanges = {};
  let queue: Promise<unknown> = Promise.resolve();
  let isFlushQueued = false;
  let waitingRequests = 0;
  let isStopped = false;

  const persist = () => {
    AsyncStorage.setItem(storageKey, JSON.stringify(pending)).catch((error) => {
      console.warn('Could not save the attempt on the device', error);
    });
  };

  const forget = (quizId: string) => {
    delete pending[quizId];
    persist();
  };

  const enqueue = <Result>(task: () => Promise<Result>) => {
    const result = queue.then(task);
    queue = result.catch(() => { });
    return result;
  };

  const flush = () => {
    if (isFlushQueued) {
      return;
    }
    isFlushQueued = true;
    enqueue(async () => {
      isFlushQueued = false;
      for (const [quizId, change] of Object.entries(pending)) {
        // The user is waiting for another request, so the rest is sent after it.
        if (isStopped || waitingRequests > 0) {
          return;
        }
        try {
          await (change
            ? progressApi.saveAttempt(Number(quizId), change)
            : progressApi.discardAttempt(Number(quizId)));
        } catch (error) {
          if (!isRefused(error)) {
            return;
          }
          console.warn('The attempt was refused', error);
        }
        // Keeps a newer change made during the request.
        if (pending[quizId] === change) {
          forget(quizId);
        }
      }
    });
  };

  /** Runs before the pending changes, but after a request that already started. */
  const runFirst = async <Result>(task: () => Promise<Result>) => {
    waitingRequests += 1;
    try {
      return await enqueue(task);
    } finally {
      waitingRequests -= 1;
      flush();
    }
  };

  return {
    /** Loads the changes left on the device. */
    load: async () => {
      isStopped = false;
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        pending = saved ? JSON.parse(saved) : {};
      } catch (error) {
        console.warn('Could not load the attempts saved on the device', error);
      }
    },
    /** The changes not sent yet are newer than what came from the account. */
    applyPending: (attempts: Progress['attempts']): Progress['attempts'] =>
      Object.fromEntries(
        Object.entries({ ...attempts, ...pending }).filter((entry): entry is [string, QuizAttempt] => entry[1] !== null)
      ),
    change: (quizId: number, attempt: QuizAttempt | null) => {
      pending[quizId] = attempt;
      persist();
      flush();
    },
    /** The API ends the attempt when it receives the answers. When it fails, the attempt is kept. */
    submit: (...params: Parameters<typeof progressApi.submitAnswers>) =>
      runFirst(async () => {
        const result = await progressApi.submitAnswers(...params);
        forget(String(params[0]));
        return result;
      }),
    clear: () =>
      runFirst(async () => {
        await progressApi.clearProgress();
        pending = {};
        persist();
      }),
    flush,
    /** Nothing is sent until the next load, so the changes of one user never go to the account of another. */
    stop: () => {
      isStopped = true;
    },
  };
}
