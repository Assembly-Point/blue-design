// The one fetch wrapper for JSON APIs: same-origin cookies, JSON in and out, errors as ApiError.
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
