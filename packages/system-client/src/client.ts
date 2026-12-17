/**
 * client.ts: typed client for the "system" API (sign-in, accounts, sessions, roadmap, status)
 *
 * Context: every APDS app that shows the account menu, the roadmap or the status page talks to
 * the same Worker routes under /design/api. This file is the one place that knows those paths,
 * so a UI component never builds a URL by hand and never repeats an error rule.
 * What it implements: createSystemClient(base) returns a SystemClient object whose methods map
 * one to one onto Worker routes: me, sessions, revoke, roadmap, vote, status, build, and the
 * account actions (logout, switch account, display name). Each one is a thin wrapper over
 * createApiCall from @apds/core, so failures arrive as ApiError with the HTTP status.
 * Gotcha: loginUrl() is not a fetch. It only builds a URL, and the browser must navigate to it.
 * Gotcha: the default base is DEFAULT_BASE, and hooks.ts falls back to a client built on it.
 */
import { ApiError, createApiCall } from '@apds/core/api';
import type {
  Build,
  Connection,
  Me,
  RoadmapList,
  RoadmapStatusValue,
  SessionInfo,
  SignInList,
  StatusReport,
  VoteResult,
} from './types';

export const DEFAULT_BASE = '/design/api';

export { ApiError };

/** popup: sign in from a popup window. addAccount: show the account chooser (Add account). */
export interface LoginOptions {
  popup?: boolean;
  addAccount?: boolean;
}

export interface SystemClient {
  me(): Promise<Me>;
  /** Where to send the browser to sign in. Navigate to it; it is not a fetch. */
  loginUrl(returnTo?: string, options?: LoginOptions): string;
  switchAccount(sid: string): Promise<void>;
  logout(): Promise<void>;
  setDisplayName(displayName: string | null): Promise<void>;
  sessions(): Promise<SessionInfo[]>;
  revokeSession(id: string): Promise<void>;
  revokeAllSessions(): Promise<void>;
  signIns(): Promise<SignInList>;
  connections(): Promise<Connection[]>;
  /** Disconnects a service; for Google this signs every session of the account out. */
  disconnect(id: string): Promise<void>;
  /** Erases the signed-in account on the server. The caller must pass the typed confirmation word. */
  deleteAccount(confirm: 'DELETE' | 'SUPPRIMER'): Promise<void>;
  /** Erases the signed-in person's saved cloud documents; the account stays. Returns the row count. */
  deleteMyData(): Promise<{ docs: number }>;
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
  const call = createApiCall(base, f);
  return {
    me: () => call('/auth/me'),
    loginUrl: (returnTo, options) => {
      const q = new URLSearchParams();
      if (returnTo) q.set('returnTo', returnTo);
      if (options?.popup) q.set('popup', '1');
      if (options?.addAccount) q.set('addAccount', '1');
      const qs = q.toString();
      return `${base}/auth/login${qs ? `?${qs}` : ''}`;
    },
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
    signIns: () => call('/account/sign-ins'),
    connections: async () =>
      (await call<{ connections: Connection[] }>('/account/connections')).connections,
    disconnect: async (id) =>
      void (await call(`/account/connections/${encodeURIComponent(id)}`, { method: 'DELETE' })),
    deleteAccount: async (confirm) =>
      void (await call('/account/delete', { method: 'POST', json: { confirm } })),
    deleteMyData: () => call<{ docs: number }>('/me/data', { method: 'DELETE' }),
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
