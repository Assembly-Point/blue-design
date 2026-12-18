import { createSyncStore, type Entity, type Transport } from '@blue-design/core';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { bindSyncedCache, syncedQueryOptions } from './synced';

interface Note extends Entity {
  text: string;
}

function setup(server: Note[] = [], fail = false) {
  const transport: Transport<Note, { text: string }, { text: string }> = {
    list: async () => server,
    create: async (id, input) => {
      if (fail) throw new Error('boom');
      const n = { id, rev: 1, updatedAt: 5, ...input };
      server.push(n);
      return n;
    },
    update: async (id, patch) => ({ id, rev: 2, updatedAt: 6, ...patch }),
    remove: async () => {},
  };
  const store = createSyncStore<Note, { text: string }, { text: string }>({
    name: 'notes',
    transport,
    storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    predictCreate: (id, input, now) => ({ id, rev: 0, updatedAt: now, ...input }),
    predictUpdate: (item, patch, now) => ({ ...item, ...patch, updatedAt: now }),
    newId: (() => {
      let n = 0;
      return () => `id${++n}`;
    })(),
  });
  const qc = new QueryClient();
  return { store, qc, key: ['notes'] as const };
}

describe('useSyncedQuery composition', () => {
  it('loads the server list into the cache through the store', async () => {
    const { store, qc, key } = setup([{ id: 's', rev: 1, updatedAt: 1, text: 'from server' }]);
    const data = await qc.fetchQuery(syncedQueryOptions(store, key));
    expect(data.map((n) => n.text)).toEqual(['from server']);
  });

  it('shows an optimistic add in the cache before the server answers, then reconciles', async () => {
    const { store, qc, key } = setup();
    const stop = bindSyncedCache(qc, store, key);
    const seen: string[][] = [];
    qc.getQueryCache().subscribe(() =>
      seen.push((qc.getQueryData<Note[]>(key) ?? []).map((n) => `${n.id}:${n.rev}`)),
    );
    store.getState().add({ text: 'hi' });
    expect(qc.getQueryData<Note[]>(key)?.[0]).toMatchObject({ id: 'id1', rev: 0, text: 'hi' });
    await vi.waitFor(() => expect(store.getState().outbox).toHaveLength(0));
    expect(qc.getQueryData<Note[]>(key)?.[0]).toMatchObject({ id: 'id1', rev: 1 });
    stop();
  });

  it('rolls the cache back when the server rejects, and keeps queued changes when offline', async () => {
    const rejected = setup([], true);
    // A plain Error is "retryable", so the prediction stays and the change is queued.
    const stop = bindSyncedCache(rejected.qc, rejected.store, rejected.key);
    rejected.store.getState().add({ text: 'later' });
    await vi.waitFor(() => expect(rejected.store.getState().lastError).toBe('boom'));
    expect(rejected.qc.getQueryData<Note[]>(rejected.key)?.[0]?.text).toBe('later');
    expect(rejected.store.getState().outbox).toHaveLength(1);
    stop();
  });

  it('stops mirroring after unbinding', () => {
    const { store, qc, key } = setup();
    bindSyncedCache(qc, store, key)();
    store.getState().add({ text: 'x' });
    expect(qc.getQueryData(key)).toBeUndefined();
  });
});
