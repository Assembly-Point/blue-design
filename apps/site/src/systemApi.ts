/**
 * systemApi.ts: the live calls to the Worker API for the wiki, votes on roadmap items and service status.
 *
 * Where it lives: apps/site/src, used by RoadmapVotes.tsx and ServiceStatus.tsx. The API is served
 * by the Worker under /design/api.
 * Problem: the wiki is mostly static, but a few things must be live (how many people want an item,
 * whether a third-party service is down). Those calls should be cached, retried and easy to use from components.
 * What it does: defines the shapes of the vote list and the service states, then exposes TanStack
 * Query hooks: useVoteList and useServiceStatus for reading, useSetVote for voting (which refreshes the list).
 * Gotcha: the static roadmap.json stays the fallback. If the API is down, the roadmap still shows.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

/** Live API from the worker (/design/api). The static roadmap.json stays the fallback for the wiki. */
const BASE = '/design/api';

export interface VoteItem {
  id: string;
  group: string;
  title: string;
  status: 'todo' | 'doing' | 'done';
  src: string | null;
  votes: number;
  voted: boolean;
}
export interface VoteList {
  items: VoteItem[];
  voter: 'user' | 'anonymous';
}
export interface VoteResult {
  id: string;
  votes: number;
  voted: boolean;
}

export type ServiceState = 'ok' | 'warn' | 'down' | 'unknown';
export interface ServiceRow {
  id: string;
  name: string;
  group: 'own' | 'external';
  state: ServiceState;
  ms: number | null;
  detail: string | null;
  page: string | null;
  uptime24h: number | null;
  history: ServiceState[];
}
export interface StatusReport {
  state: ServiceState;
  verdict: string;
  checkedAt: number;
  services: ServiceRow[];
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
    ...init,
    headers: init?.body ? { 'content-type': 'application/json' } : undefined,
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return (await res.json()) as T;
}

const ROADMAP_KEY = ['api', 'roadmap'] as const;
const STATUS_KEY = ['api', 'status'] as const;

export const useVoteList = () =>
  useQuery({ queryKey: ROADMAP_KEY, queryFn: () => api<VoteList>('/roadmap') });

/** Optimistic vote: flips at once, rolls back on error, then settles on the server's count. */
export const useSetVote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; voted: boolean }) =>
      api<VoteResult>(`/roadmap/${encodeURIComponent(v.id)}/vote`, {
        method: 'PUT',
        body: JSON.stringify({ voted: v.voted }),
      }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: ROADMAP_KEY });
      const before = qc.getQueryData<VoteList>(ROADMAP_KEY);
      qc.setQueryData<VoteList>(
        ROADMAP_KEY,
        (old) =>
          old && {
            ...old,
            items: old.items.map((i) =>
              i.id === v.id
                ? { ...i, voted: v.voted, votes: Math.max(0, i.votes + (v.voted ? 1 : -1)) }
                : i,
            ),
          },
      );
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(ROADMAP_KEY, ctx.before);
    },
    onSuccess: (r) =>
      qc.setQueryData<VoteList>(
        ROADMAP_KEY,
        (old) =>
          old && {
            ...old,
            items: old.items.map((i) =>
              i.id === r.id ? { ...i, votes: r.votes, voted: r.voted } : i,
            ),
          },
      ),
  });
};

/** The server caches 60 s, so polling faster is pointless. */
export const useServiceStatus = () =>
  useQuery({
    queryKey: STATUS_KEY,
    queryFn: () => api<StatusReport>('/status'),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
