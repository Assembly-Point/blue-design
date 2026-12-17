/**
 * hooks.ts: React hooks that give components the system API with caching and mutations
 *
 * Context: the account menu, the roadmap, the status page and the build badge all need the same
 * server data. Rather than each component fetching on its own, these hooks put every system call
 * into TanStack Query, so two components asking for "me" share one request and one cache entry.
 * What it implements: SystemClientProvider lets an app inject its own client (for tests, or a
 * different base path); without one, useSystemClient() falls back to the default client. The
 * query keys live in systemKeys, so invalidation is precise. useMe, useSessions and the roadmap
 * queries are reads; useLogout, useSwitchAccount, useRevokeSession and friends are mutations.
 * Gotcha: every account change (logout, switch, revoke) invalidates the whole ['system'] tree,
 * because voting state and the signed-in identity both depend on who is signed in.
 */
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, createElement, type ReactNode, useContext, useMemo } from 'react';
import { createSystemClient, type SystemClient } from './client';
import type { Me, RoadmapList, RoadmapStatusValue, VoteResult } from './types';

const ClientContext = createContext<SystemClient | null>(null);

export function SystemClientProvider(props: {
  client?: SystemClient;
  base?: string;
  children: ReactNode;
}) {
  const client = useMemo(
    () => props.client ?? createSystemClient(props.base),
    [props.client, props.base],
  );
  return createElement(ClientContext.Provider, { value: client }, props.children);
}

export function useSystemClient(): SystemClient {
  return useContext(ClientContext) ?? DEFAULT;
}
const DEFAULT = createSystemClient();

export const systemKeys = {
  me: ['system', 'me'] as const,
  sessions: ['system', 'sessions'] as const,
  signIns: ['system', 'sign-ins'] as const,
  connections: ['system', 'connections'] as const,
  roadmap: (status?: RoadmapStatusValue) => ['system', 'roadmap', status ?? 'all'] as const,
  status: ['system', 'status'] as const,
  build: ['system', 'build'] as const,
};

export const useMe = () => {
  const c = useSystemClient();
  return useQuery({ queryKey: systemKeys.me, queryFn: () => c.me(), staleTime: 30_000 });
};

export const useSessions = () => {
  const c = useSystemClient();
  return useQuery({ queryKey: systemKeys.sessions, queryFn: () => c.sessions() });
};

export const useSignIns = () => {
  const c = useSystemClient();
  return useQuery({ queryKey: systemKeys.signIns, queryFn: () => c.signIns() });
};

export const useConnections = () => {
  const c = useSystemClient();
  return useQuery({ queryKey: systemKeys.connections, queryFn: () => c.connections() });
};

/** After any account change every account-scoped query is stale, and voting state with it. */
function useInvalidateAccount() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['system'] })]);
}

export const useLogout = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({ mutationFn: () => c.logout(), onSuccess: done });
};
/** Erases the signed-in account on the server, then invalidates every account-scoped query. */
export const useDeleteAccount = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({
    mutationFn: (confirm: 'DELETE' | 'SUPPRIMER') => c.deleteAccount(confirm),
    onSuccess: done,
  });
};
export const useSwitchAccount = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({ mutationFn: (sid: string) => c.switchAccount(sid), onSuccess: done });
};
export const useRevokeSession = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({ mutationFn: (id: string) => c.revokeSession(id), onSuccess: done });
};
export const useRevokeAllSessions = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({ mutationFn: () => c.revokeAllSessions(), onSuccess: done });
};
export const useSetDisplayName = () => {
  const c = useSystemClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string | null) => c.setDisplayName(name),
    onSuccess: () => qc.invalidateQueries({ queryKey: systemKeys.me }),
  });
};

export const roadmapQuery = (c: SystemClient, status?: RoadmapStatusValue) => ({
  queryKey: systemKeys.roadmap(status),
  queryFn: () => c.roadmap(status),
});
export const useRoadmap = (status?: RoadmapStatusValue) =>
  useQuery(roadmapQuery(useSystemClient(), status));

/** Optimistic vote: flips at once, rolls back on error, then settles on the server's count. */
export const voteMutationOptions = (c: SystemClient, qc: QueryClient) => {
  const prefix = ['system', 'roadmap'] as const;
  return {
    mutationFn: (v: { id: string; voted: boolean }) => c.vote(v.id, v.voted),
    onMutate: async (v: { id: string; voted: boolean }) => {
      await qc.cancelQueries({ queryKey: prefix });
      const before = qc.getQueriesData<RoadmapList>({ queryKey: prefix });
      qc.setQueriesData<RoadmapList>(
        { queryKey: prefix },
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
    onError: (
      _e: unknown,
      _v: unknown,
      ctx: { before: [readonly unknown[], RoadmapList | undefined][] } | undefined,
    ) => {
      for (const [key, data] of ctx?.before ?? []) qc.setQueryData(key, data);
    },
    onSuccess: (r: VoteResult) => {
      qc.setQueriesData<RoadmapList>(
        { queryKey: prefix },
        (old) =>
          old && { ...old, items: old.items.map((i) => (i.id === r.id ? { ...i, ...r } : i)) },
      );
    },
  };
};
export const useVote = () => useMutation(voteMutationOptions(useSystemClient(), useQueryClient()));

export const useSetItemStatus = () => {
  const c = useSystemClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; status: RoadmapStatusValue }) => c.setItemStatus(v.id, v.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['system', 'roadmap'] }),
  });
};

/** The server caches 60 s, so polling faster is pointless. */
export const useServiceStatus = () => {
  const c = useSystemClient();
  return useQuery({
    queryKey: systemKeys.status,
    queryFn: () => c.status(),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
};

/** Polls faster while a run is active so the ETA moves. */
export const useBuild = () => {
  const c = useSystemClient();
  return useQuery({
    queryKey: systemKeys.build,
    queryFn: () => c.build(),
    refetchInterval: (q) => (q.state.data?.run?.state === 'running' ? 15_000 : 60_000),
  });
};

export type { Me };

/** Disconnects a service, then refreshes every account-scoped query (signing out, for Google). */
export const useDisconnect = () => {
  const c = useSystemClient();
  const done = useInvalidateAccount();
  return useMutation({ mutationFn: (id: string) => c.disconnect(id), onSuccess: done });
};
