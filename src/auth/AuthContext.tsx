import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import type { Session, User } from '../api/auth';
import { ApiError, setAuthToken, setSessionExpiredHandler } from '../api/client';
import LoadStatus from '../components/LoadStatus';
import { tokenStorage } from './tokenStorage';

interface AuthContextValue {
  /** null when nobody is logged in. */
  user: User | null;
  signIn: (credentials: { email: string; password: string }) => Promise<void>;
  signUp: (account: { name: string; email: string; password: string }) => Promise<void>;
  /** Creates a new password with the code sent by email, and logs in. */
  resetPassword: (reset: { email: string; code: string; newPassword: string }) => Promise<void>;
  changeEmail: (change: { email: string; currentPassword: string }) => Promise<void>;
  /** Also ends the sessions on the other devices. */
  changePassword: (change: { currentPassword: string; newPassword: string }) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Returns the user of the login saved on the device, or null when there is none. */
async function restoreUser() {
  const token = await tokenStorage.get().catch((error) => {
    // Without the saved token the user just has to log in again.
    console.warn('Could not read the saved login', error);
    return null;
  });
  if (!token) {
    return null;
  }

  setAuthToken(token);
  try {
    return await authApi.fetchUser();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // undefined while the saved login is loading.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [hasError, setHasError] = useState(false);

  const clearSession = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    tokenStorage.remove().catch((error) => console.warn('Could not remove the saved login', error));
  }, []);

  const load = useCallback(() => {
    setHasError(false);
    restoreUser()
      .then(setUser)
      .catch((error) => {
        console.warn('Could not restore the login', error);
        setHasError(true);
      });
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    load();
    return () => setSessionExpiredHandler(null);
  }, [clearSession, load]);

  const actions = useMemo(() => {
    const startSession = async ({ token, user: newUser }: Session) => {
      setAuthToken(token);
      await tokenStorage.set(token).catch((error) => console.warn('Could not save the login', error));
      setUser(newUser);
    };

    return {
      signIn: async (credentials: Parameters<AuthContextValue['signIn']>[0]) =>
        startSession(await authApi.login(credentials)),
      signUp: async (account: Parameters<AuthContextValue['signUp']>[0]) =>
        startSession(await authApi.register(account)),
      resetPassword: async (reset: Parameters<AuthContextValue['resetPassword']>[0]) =>
        startSession(await authApi.resetPassword(reset)),
      changeEmail: async (change: Parameters<AuthContextValue['changeEmail']>[0]) =>
        setUser(await authApi.changeEmail(change)),
      changePassword: authApi.changePassword,
      signOut: () => {
        // Leaves the account on this device even when the API cannot be reached.
        authApi.logout().catch((error) => console.warn('Could not end the session on the server', error));
        clearSession();
      },
    };
  }, [clearSession]);

  const value = useMemo(() => (user === undefined ? null : { user, ...actions }), [user, actions]);

  if (!value) {
    return <LoadStatus errorTitle={hasError ? 'Não foi possível entrar' : undefined} onRetry={load} />;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return auth;
}

/** For screens that only exist after the login. */
export function useUser() {
  const { user } = useAuth();
  if (!user) {
    throw new Error('useUser must be used by a logged in user');
  }
  return user;
}
