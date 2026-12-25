export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const getToken = () => localStorage.getItem('token');
export const setToken = (token: string) => localStorage.setItem('token', token);
export const clearToken = () => localStorage.removeItem('token');

export type AccountStep = 'email_unverified' | 'username_required' | 'consent_required';

export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 when the server could not be reached. */
    readonly status: number,
    /** Set on 403 when the account still has to finish sign-up. */
    readonly code?: AccountStep,
    /** Field messages from a 422. */
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }

  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0];
  }
}

type Query = Record<string, string | number | undefined>;

interface Options {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** A FormData body is sent as multipart, anything else as JSON. */
  body?: unknown;
  query?: Query;
}

export async function request<T>(path: string, { method = 'GET', body, query }: Options = {}): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('We could not reach Smart Piggy. Check your connection and try again.', 0);
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    // The session ended (expired, signed out elsewhere, or the password was reset).
    if (response.status === 401 && token) {
      clearToken();
      window.location.assign('/sign-in');
    }
    const message =
      response.status === 429
        ? 'Too many attempts. Please wait a moment and try again.'
        : payload?.message || 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status, payload?.code, payload?.errors);
  }

  return payload as T;
}

/** For the endpoints that wrap their result in `data`. */
export async function requestData<T>(path: string, options?: Options): Promise<T> {
  return (await request<{ data: T }>(path, options)).data;
}
