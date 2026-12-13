let cachedToken: string | null = null;
let tokenPromise: Promise<string> | null = null;

async function getSessionToken(): Promise<string> {
  if (cachedToken) {
    return cachedToken;
  }
  if (!tokenPromise) {
    tokenPromise = (async () => {
      const res = await fetch('/api/session');
      if (!res.ok) {
        throw new Error('Failed to obtain session token from Dakiya server');
      }
      const data = await res.json();
      cachedToken = data.token;
      return data.token;
    })().finally(() => {
      tokenPromise = null;
    });
  }
  return tokenPromise;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getSessionToken();
  const headers = new Headers(options.headers || {});
  headers.set('x-session-token', token);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

