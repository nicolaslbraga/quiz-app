const MIN_PASSWORD_LENGTH = 8;

// The API checks the same rules. Here they only give a faster and clearer answer.
export const getEmailError = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : 'Digite um e-mail válido.';

export const getCodeError = (code: string) =>
  /^\d{8}$/.test(code.trim()) ? undefined : 'Digite os 8 números do código.';

export const getNewPasswordError = (password: string) =>
  password.length >= MIN_PASSWORD_LENGTH ? undefined : `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
