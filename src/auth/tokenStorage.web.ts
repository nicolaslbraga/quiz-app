import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@quiz-app/token';

/** Browsers have no secure store. */
export const tokenStorage = {
  get: () => AsyncStorage.getItem(TOKEN_KEY),
  set: (token: string) => AsyncStorage.setItem(TOKEN_KEY, token),
  remove: () => AsyncStorage.removeItem(TOKEN_KEY),
};
