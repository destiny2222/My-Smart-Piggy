// Set NEXT_PUBLIC_API_URL wherever the app is built; there is no fallback.
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

// The backend ends a login after this long without a request.
const IDLE_LIMIT_MS = 60 * 60 * 1000;
// Kept beside the token, so a request from any tab counts for all of them.
const LAST_REQUEST = 'last_request_at';
const markRequest = (at = Date.now()) => localStorage.setItem(LAST_REQUEST, String(at));

export const getToken = () => localStorage.getItem('token');
export const setToken = (token: string) => {
  localStorage.setItem('token', token);
  markRequest();
};
export const clearToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem(LAST_REQUEST);
};

/** Drops the token and shows the sign-in page, with a note that the login ended. */
function endSession() {
  clearToken();
  window.location.assign('/sign-in?expired=1');
}

const isIdle = () => {
  const last = Number(localStorage.getItem(LAST_REQUEST));
  return Boolean(last) && Date.now() - last >= IDLE_LIMIT_MS;
};

/** Signs out a screen left open after the backend has already ended its login. */
export function endSessionIfIdle() {
  if (getToken() && isIdle()) endSession();
}

/** For public pages: whether someone is still signed in. Drops an ended login without redirecting. */
export function hasSession() {
  if (isIdle()) clearToken();
  return Boolean(getToken());
}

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

  const sentAt = Date.now();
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

  // Any answer but 401 means the backend has started the hour again. The token check skips
  // a request that finishes after signing out.
  if (token && response.status !== 401 && getToken() === token) markRequest(sentAt);

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    // The session ended (an hour without a request, signed out elsewhere, or the password was reset).
    if (response.status === 401 && token) endSession();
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
