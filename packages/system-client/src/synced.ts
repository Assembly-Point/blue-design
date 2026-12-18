/**
 * synced.ts: joins the server cache (TanStack Query) with the offline sync queue (@blue-design/core)
 *
 * Context: a list that must work offline (for example a roadmap vote or an item the user edits
 * on a train) needs two things at once: the last list the server confirmed, and the changes the
 * user made but the server has not yet seen. This file glues those two together for React.
 * The rule that makes it work: Query owns "what the server last said", the sync store owns
 * "what I changed and not yet sent", and the UI reads the merged view.
 * What it implements: syncedQueryOptions() is the Query fetch (it refreshes the store, then returns
 * the predicted list). bindSyncedCache() mirrors every store change into the Query cache. The hook
 * useSyncedQuery() wires both together and also returns queued count, online, syncing and error
 * flags, so the UI can show "saving" or "offline" without any extra logic.
 * Gotcha: items are sorted by updatedAt then id, so the order is stable across devices.
 */
import type { Entity, SyncStore } from '@blue-design/core';
import { type QueryClient, type QueryKey, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';

const list = <T extends Entity>(items: Record<string, T>) =>
  Object.values(items).sort((a, b) => a.updatedAt - b.updatedAt || a.id.localeCompare(b.id));

export function syncedQueryOptions<T extends Entity, C, U>(
  store: SyncStore<T, C, U>,
  key: QueryKey,
) {
  return {
    queryKey: key,
    // Pull the server list, replay queued changes on top, hand back the predicted view.
    queryFn: async (): Promise<T[]> => {
      await store.getState().refresh();
      return list(store.getState().items);
    },
  };
}

/** Mirrors every store change (optimistic add, rollback, reconciliation) into the query cache. */
export function bindSyncedCache<T extends Entity, C, U>(
  qc: QueryClient,
  store: SyncStore<T, C, U>,
  key: QueryKey,
): () => void {
  return store.subscribe((s, prev) => {
    if (s.items !== prev.items) qc.setQueryData<T[]>(key, list(s.items));
  });
}

export function useSyncedQuery<T extends Entity, C, U>(store: SyncStore<T, C, U>, key: QueryKey) {
  const qc = useQueryClient();
  useEffect(() => bindSyncedCache(qc, store, key), [qc, store, key]);
  const query = useQuery(syncedQueryOptions(store, key));
  // Re-render on queue, online and error changes too, not only on item changes.
  const s = useSyncExternalStore(store.subscribe, store.getState);
  return {
    items: query.data ?? list(s.items),
    isPending: query.isPending,
    /** Queued changes not yet confirmed by the server. */
    queued: s.outbox.length,
    online: s.online,
    syncing: s.syncing,
    error: s.lastError,
    add: s.add,
    update: s.update,
    remove: s.remove,
    isItemPending: s.isPending,
    refetch: query.refetch,
  };
}
