import { describe, expect, it } from 'vitest';
import type { KeyValueStore } from './adapters';
import { createFakeTarget } from './adapters';
import { createOfflineTarget, pendingDocs } from './offline';

function memoryKv(): KeyValueStore {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
  };
}

const doc = { id: 'p1', name: 'Project', data: '{"x":1}', updatedAt: 1 };

describe('createOfflineTarget', () => {
  it('keeps the device copy when the remote is unreachable, then flushes it on reconnect', async () => {
    const kv = memoryKv();
    const remote = createFakeTarget('cloud', 2);
    const hook: { fn?: () => void } = {};
    const t = createOfflineTarget({
      remote,
      store: kv,
      onOnline: (cb) => {
        hook.fn = cb;
        return () => {};
      },
    });

    remote.failNext = new Error('Failed to fetch');
    await expect(t.save(doc)).rejects.toThrow('Failed to fetch');
    expect(pendingDocs(kv)).toEqual([doc]);

    expect(await t.load?.('p1')).toEqual(doc);

    hook.fn?.();
    await new Promise((r) => setTimeout(r, 0));
    expect(remote.saved).toEqual([doc]);
    expect(pendingDocs(kv)).toEqual([]);
  });

  it('flush counts only the documents the remote confirmed', async () => {
    const kv = memoryKv();
    const remote = createFakeTarget('cloud', 2);
    const t = createOfflineTarget({ remote, store: kv, onOnline: () => () => {} });
    remote.failNext = new Error('down');
    await t.save(doc).catch(() => {});
    expect(await t.flush()).toBe(1);
    expect(await t.flush()).toBe(0);
  });
});
