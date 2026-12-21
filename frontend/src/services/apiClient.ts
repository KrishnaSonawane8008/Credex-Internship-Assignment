export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(
    status: number,
    message: string,
    options?: { code?: string; details?: unknown }
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}

export interface ApiClientOptions extends RequestInit {
  /** Set false for public endpoints like /api/cost_optimizer/calculate */
  requiresAuth?: boolean;
  /** Cookie name holding the JWT in document.cookie (defaults to 'meterline_token') */
  cookieName?: string;
  /** Callback when auth fails or refresh cannot recover */
  onAuthFailure?: () => void;
  /** Internal guard so a retried request never loops infinitely */
  _retry?: boolean;
}

export interface CreateApiClientOptions {
  cookieName?: string;
  refreshPath?: string;
  onAuthFailure?: () => void;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) {
    return null;
  }

  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.startsWith(target)) {
      const value = part.slice(target.length);
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }

  // Fallback for unencoded cookie names (e.g. 'meterline_token=...')
  const rawPrefix = `${name}=`;
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.startsWith(rawPrefix)) {
      return part.slice(rawPrefix.length);
    }
  }

  return null;
}

export function createApiClient(
  baseUrl: string,
  clientOptions: CreateApiClientOptions = {}
) {
  const defaultCookieName = clientOptions.cookieName ?? 'meterline_token';
  const refreshPath = clientOptions.refreshPath ?? '/api/auth/refresh';
  const defaultOnAuthFailure = clientOptions.onAuthFailure;

  let refreshPromise: Promise<boolean> | null = null;

  async function refreshSession(onAuthFailure?: () => void): Promise<boolean> {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      try {
        const res = await fetch(`${baseUrl}${refreshPath}`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          (onAuthFailure ?? defaultOnAuthFailure)?.();
          return false;
        }

        return true;
      } catch {
        (onAuthFailure ?? defaultOnAuthFailure)?.();
        return false;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }

  async function parseError(res: Response): Promise<ApiError> {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    let details: unknown;

    try {
      const body = await res.json();
      details = body;
      if (typeof body?.error === 'string') message = body.error;
      else if (typeof body?.message === 'string') message = body.message;
      if (typeof body?.code === 'string') code = body.code;
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = text;
    }

    return new ApiError(res.status, message, { code, details });
  }

  return async function apiFetch<T>(
    path: string,
    options: ApiClientOptions = {}
  ): Promise<T> {
    const {
      requiresAuth = true,
      cookieName = defaultCookieName,
      onAuthFailure,
      _retry = false,
      headers,
      body,
      ...rest
    } = options;

    const reqHeaders = new Headers(headers);

    if (
      body !== undefined &&
      !(body instanceof FormData) &&
      !reqHeaders.has('Content-Type')
    ) {
      reqHeaders.set('Content-Type', 'application/json');
    }

    if (requiresAuth && !reqHeaders.has('Authorization')) {
      const cookieToken = readCookie(cookieName);
      if (cookieToken) {
        reqHeaders.set('Authorization', `Bearer ${cookieToken}`);
      }
    }

    const res = await fetch(`${baseUrl}${path}`, {
      ...rest,
      body,
      headers: reqHeaders,
      credentials: rest.credentials ?? 'include',
    });

    if (res.status === 401 && requiresAuth && !_retry) {
      const refreshed = await refreshSession(onAuthFailure);
      if (refreshed) {
        return apiFetch<T>(path, {
          ...options,
          headers: reqHeaders,
          _retry: true,
        });
      }
    }

    if (!res.ok) {
      throw await parseError(res);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    return (await res.json()) as T;
  };
}
