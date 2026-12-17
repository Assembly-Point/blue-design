import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  backoffDelay,
  createSyncStore,
  memoryStorage,
  type Transport,
  TransportError,
} from './sync';

interface Todo {
  id: string;
  title: string;
  rev: number;
  updatedAt: number;
}

function fakeServer() {
  const db = new Map<string, Todo>();
  let fail: 'none' | 'network' | 'reject' = 'none';
  let calls = 0;
  const gate = () => {
    calls++;
    if (fail === 'network') throw new TransportError('offline', true);
    if (fail === 'reject') throw new TransportError('nope', false);
  };
  const transport: Transport<Todo, { title: string }, { title: string }> = {
    async list() {
      gate();
      return [...db.values()];
    },
    async create(id, input) {
      gate();
      const t = { id, title: input.title, rev: 1, updatedAt: 1000 };
      db.set(id, t);
      return t;
    },
    async update(id, patch) {
      gate();
      const cur = db.get(id);
      if (!cur) throw new TransportError('missing', false);
      const t = { ...cur, ...patch, rev: cur.rev + 1 };
      db.set(id, t);
      return t;
    },
    async remove(id) {
      gate();
      db.delete(id);
    },
  };
  return {
    db,
    transport,
    setFail: (f: typeof fail) => {
      fail = f;
    },
    calls: () => calls,
  };
}

function make(server = fakeServer(), storage = memoryStorage()) {
  let n = 0;
  const onRejected = vi.fn();
  const store = createSyncStore<Todo, { title: string }, { title: string }>({
    name: 'test',
    transport: server.transport,
    storage,
    now: () => Date.now(),
    newId: () => `id${++n}`,
    baseDelayMs: 100,
    predictCreate: (id, input, now) => ({ id, title: input.title, rev: 0, updatedAt: now }),
    predictUpdate: (item, patch, now) => ({ ...item, ...patch, updatedAt: now }),
    onRejected,
  });
  return { store, server, storage, onRejected };
}

const tick = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('backoffDelay', () => {
  it('doubles and caps', () => {
    expect([0, 1, 2, 3].map((a) => backoffDelay(a, 100, 500))).toEqual([100, 200, 400, 500]);
  });
});

describe('sync store', () => {
  it('shows a created item at once, then swaps in the server version', async () => {
    const { store, server } = make();
    const id = store.getState().add({ title: 'milk' });
    expect(store.getState().items[id]?.rev).toBe(0);
    expect(store.getState().isPending(id)).toBe(true);
    await tick();
    expect(store.getState().items[id]?.rev).toBe(1);
    expect(store.getState().outbox).toHaveLength(0);
    expect(server.db.get(id)?.title).toBe('milk');
  });

  it('queues changes while offline and sends them in order when back online', async () => {
    const { store, server } = make();
    store.getState().setOnline(false);
    const id = store.getState().add({ title: 'a' });
    store.getState().update(id, { title: 'b' });
    await tick();
    expect(server.calls()).toBe(0);
    expect(store.getState().items[id]?.title).toBe('b');
    expect(store.getState().outbox).toHaveLength(2);
    store.getState().setOnline(true);
    await tick();
    expect(server.db.get(id)?.title).toBe('b');
    expect(server.db.get(id)?.rev).toBe(2);
    expect(store.getState().outbox).toHaveLength(0);
  });

  it('retries a network failure with backoff and keeps the prediction', async () => {
    const { store, server } = make();
    server.setFail('network');
    const id = store.getState().add({ title: 'x' });
    await tick();
    expect(store.getState().outbox[0]?.attempts).toBe(1);
    expect(store.getState().items[id]?.title).toBe('x');
    server.setFail('none');
    await vi.advanceTimersByTimeAsync(150);
    expect(store.getState().outbox).toHaveLength(0);
    expect(server.db.has(id)).toBe(true);
  });

  it('rolls back when the server rejects the change', async () => {
    const { store, server, onRejected } = make();
    const id = store.getState().add({ title: 'keep' });
    await tick();
    server.setFail('reject');
    store.getState().update(id, { title: 'bad' });
    expect(store.getState().items[id]?.title).toBe('bad');
    await tick();
    expect(store.getState().items[id]?.title).toBe('keep');
    expect(store.getState().outbox).toHaveLength(0);
    expect(onRejected).toHaveBeenCalledWith('nope');
  });

  it('removes a rejected create from view', async () => {
    const { store, server } = make();
    server.setFail('reject');
    const id = store.getState().add({ title: 'ghost' });
    await tick();
    expect(store.getState().items[id]).toBeUndefined();
  });

  it('refresh merges server data under still-queued local changes', async () => {
    const { store, server } = make();
    server.db.set('s1', { id: 's1', title: 'server', rev: 3, updatedAt: 5 });
    store.getState().setOnline(false);
    store.getState().setOnline(true);
    await store.getState().refresh();
    expect(store.getState().items.s1?.title).toBe('server');
    store.getState().setOnline(false);
    store.getState().update('s1', { title: 'local' });
    store.getState().setOnline(true);
    server.setFail('network');
    await tick();
    await store.getState().refresh();
    expect(store.getState().items.s1?.title).toBe('local');
  });

  it('survives a reload: the outbox is restored from storage and sent', async () => {
    const first = make();
    first.store.getState().setOnline(false);
    const id = first.store.getState().add({ title: 'offline note' });
    await tick();
    const second = make(first.server, first.storage);
    await tick();
    expect(second.store.getState().items[id]?.title).toBe('offline note');
    expect(first.server.db.has(id)).toBe(true);
  });
});
