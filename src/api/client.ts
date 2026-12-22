// In development, makes paths such as /api/quizzes point to the Expo server also on the phone.
import '@expo/metro-runtime';

// Set EXPO_PUBLIC_API_URL when the API has its own address, as in a published app.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? '';
const TIMEOUT_IN_MS = 10_000;

/** The API answered, but refused the request. The message can be shown to the user. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let authToken: string | null = null;
let onSessionExpired: (() => void) | null = null;

/** The token goes with every request from now on. */
export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const setSessionExpiredHandler = (handler: (() => void) | null) => {
  onSessionExpired = handler;
};

/** Calls the API and returns the JSON response. Throws when it cannot connect or the API refuses. */
export async function request<Response>(
  path: string,
  options?: { method: 'POST' | 'PUT' | 'DELETE'; body?: unknown }
): Promise<Response> {
  const token = authToken;
  const headers: Record<string, string> = {};
  if (token) {
    headers.authorization = `Bearer ${token}`;
  }
  if (options?.body !== undefined) {
    headers['content-type'] = 'application/json';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_IN_MS);

  try {
    const response = await fetch(`${BASE_URL}/api${path}`, {
      method: options?.method ?? 'GET',
      headers,
      body: options?.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });

    if (response.status === 204) {
      return undefined as Response;
    }

    const data = await response.json();
    if (!response.ok) {
      // Ignores late answers to requests made with a previous login.
      if (response.status === 401 && token && token === authToken) {
        onSessionExpired?.();
      }
      throw new ApiError(response.status, data.message);
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}
