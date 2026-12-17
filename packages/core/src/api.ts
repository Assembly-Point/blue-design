/**
 * api.ts: the one fetch wrapper for JSON APIs, used by every app to talk to the Worker
 *
 * Context: the apps call the Hono API on the Worker under /design/api. Every request goes
 * through this helper so cookies, JSON encoding and error handling are identical everywhere.
 * What it gives you: createApiCall(base) returns a typed `call(path, init)`. Pass `json` to send
 * a JSON body; the response is parsed for you, and 204 No Content resolves to undefined.
 * Failure is always an ApiError carrying the HTTP status and the server's `{ error }` message,
 * so UI code can branch on `err.status` (for example 401 or 422) instead of parsing text.
 * Gotcha: the default calls the global fetch lazily, so tests can swap it or pass their own.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface ApiInit extends Omit<RequestInit, 'body'> {
  /** Sent as the JSON body, with the content-type header. */
  json?: unknown;
}

export type ApiCall = <T>(path: string, init?: ApiInit) => Promise<T>;

/** `call('/roadmap')` resolves with the parsed body; 4xx/5xx reject with the server's `{ error }` text. */
export function createApiCall(base: string, f: typeof fetch = (...a) => fetch(...a)): ApiCall {
  return async function call<T>(path: string, init?: ApiInit): Promise<T> {
    const { json, ...rest } = init ?? {};
    const res = await f(`${base}${path}`, {
      credentials: 'same-origin',
      ...rest,
      ...(json === undefined
        ? {}
        : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(json) }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  };
}
