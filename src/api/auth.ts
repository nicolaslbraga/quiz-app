import { request } from './client';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Session {
  token: string;
  user: User;
}

export const register = (account: { name: string; email: string; password: string }) =>
  request<Session>('/auth/register', { method: 'POST', body: account });

export const login = (credentials: { email: string; password: string }) =>
  request<Session>('/auth/login', { method: 'POST', body: credentials });

/** Sends a code to the email. The API does not tell whether the account exists. */
export const forgotPassword = (email: string) =>
  request<void>('/auth/forgot-password', { method: 'POST', body: { email } });

export const resetPassword = (reset: { email: string; code: string; newPassword: string }) =>
  request<Session>('/auth/reset-password', { method: 'POST', body: reset });

export const fetchUser = () => request<User>('/auth/me');

export const changeEmail = (change: { email: string; currentPassword: string }) =>
  request<User>('/auth/email', { method: 'POST', body: change });

export const changePassword = (change: { currentPassword: string; newPassword: string }) =>
  request<void>('/auth/password', { method: 'POST', body: change });

export const logout = () => request<void>('/auth/logout', { method: 'POST' });
