import type {
  Build,
  Me,
  RoadmapList,
  RoadmapStatusValue,
  SessionInfo,
  StatusReport,
  VoteResult,
} from './types';

export const DEFAULT_BASE = '/design/api';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface SystemClient {
  me(): Promise<Me>;
  /** Where to send the browser to sign in. Navigate to it; it is not a fetch. */
  loginUrl(returnTo?: string): string;
  switchAccount(sid: string): Promise<void>;
  logout(): Promise<void>;
  setDisplayName(displayName: string | null): Promise<void>;
  sessions(): Promise<SessionInfo[]>;
  revokeSession(id: string): Promise<void>;
  revokeAllSessions(): Promise<void>;
  roadmap(status?: RoadmapStatusValue): Promise<RoadmapList>;
  vote(id: string, voted: boolean): Promise<VoteResult>;
  setItemStatus(id: string, status: RoadmapStatusValue): Promise<void>;
  status(): Promise<StatusReport>;
  build(): Promise<Build>;
}

export function createSystemClient(
  base = DEFAULT_BASE,
  f: typeof fetch = (...a) => fetch(...a),
): SystemClient {
  async function call<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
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
    return (await res.json()) as T;
  }
  return {
    me: () => call('/auth/me'),
    loginUrl: (returnTo) =>
      `${base}/auth/login${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`,
    switchAccount: async (sid) =>
      void (await call('/auth/switch', { method: 'POST', json: { sid } })),
    logout: async () => void (await call('/auth/logout', { method: 'POST' })),
    setDisplayName: async (displayName) =>
      void (await call('/account/profile', { method: 'PATCH', json: { displayName } })),
    sessions: async () => (await call<{ sessions: SessionInfo[] }>('/account/sessions')).sessions,
    revokeSession: async (id) =>
      void (await call(`/account/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' })),
    revokeAllSessions: async () =>
      void (await call('/account/sessions/revoke-all', { method: 'POST' })),
    roadmap: (status) => call(`/roadmap${status ? `?status=${status}` : ''}`),
    vote: (id, voted) =>
      call(`/roadmap/${encodeURIComponent(id)}/vote`, { method: 'PUT', json: { voted } }),
    setItemStatus: async (id, status) =>
      void (await call(`/roadmap/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        json: { status },
      })),
    status: () => call('/status'),
    build: () => call('/build'),
  };
}
