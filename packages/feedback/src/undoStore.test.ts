import { describe, expect, it } from 'vitest';
import type { StorageLike } from './store';
import {
  createUndoStore,
  MAX_UNDOS,
  registerUndoHandler,
  UNDO_STORAGE_KEY,
  UNDO_TTL_MS,
} from './undoStore';

/** Fake storage: a plain Map behind the StorageLike shape. */
function fakeStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
}

describe('undo store', () => {
  it('runs the named handler with its payload after a reload', () => {
    const storage = fakeStorage();
    const clock = 1_000;
    const now = () => clock;
    const first = createUndoStore({ storage, now });
    const id = first.push({ label: 'Deleted', handler: 'test.restoreItem', payload: { n: 3 } });

    // A reload: a new store reads the same storage, and the handler is registered again.
    const received: unknown[] = [];
    registerUndoHandler('test.restoreItem', (p) => received.push(p));
    const second = createUndoStore({ storage, now });
    expect(second.list().map((e) => e.id)).toEqual([id]);
    expect(second.undo(id)).toBe(true);
    expect(received).toEqual([{ n: 3 }]);
    expect(second.list()).toEqual([]);
  });

  it('keeps an entry whose handler is not registered', () => {
    const storage = fakeStorage();
    const store = createUndoStore({ storage, now: () => 1 });
    const id = store.push({ label: 'x', handler: 'test.unknown', payload: null });
    expect(store.undo(id)).toBe(false);
    expect(store.list()).toHaveLength(1);
  });

  it('keeps at most 20 entries, dropping the oldest', () => {
    const store = createUndoStore({ storage: fakeStorage(), now: () => 1 });
    for (let i = 0; i < MAX_UNDOS + 5; i++)
      store.push({ label: `n${i}`, handler: 'test.any', payload: i });
    const labels = store.list().map((e) => e.label);
    expect(labels).toHaveLength(MAX_UNDOS);
    expect(labels[0]).toBe('n5');
  });

  it('drops entries older than 24 hours when read back', () => {
    const storage = fakeStorage();
    let clock = 0;
    const store = createUndoStore({ storage, now: () => clock });
    store.push({ label: 'old', handler: 'test.any', payload: 1 });
    clock = UNDO_TTL_MS - 1;
    store.push({ label: 'recent', handler: 'test.any', payload: 2 });
    clock = UNDO_TTL_MS + 10;
    const later = createUndoStore({ storage, now: () => clock });
    expect(later.list().map((e) => e.label)).toEqual(['recent']);
  });

  it('refuses a payload that is not JSON and saves nothing for it', () => {
    const storage = fakeStorage();
    const store = createUndoStore({ storage, now: () => 1 });
    expect(() =>
      store.push({ label: 'bad', handler: 'test.any', payload: 10n as never }),
    ).toThrow();
    expect(store.list()).toHaveLength(0);
  });

  it('saves only id, label, handler, payload and at, as JSON', () => {
    const storage = fakeStorage();
    const store = createUndoStore({ storage, now: () => 42 });
    store.push({ label: 'L', handler: 'test.any', payload: ['a'] });
    const saved = JSON.parse(storage.map.get(UNDO_STORAGE_KEY) ?? '[]');
    expect(saved).toHaveLength(1);
    expect(Object.keys(saved[0]).sort()).toEqual(['at', 'handler', 'id', 'label', 'payload']);
    expect(saved[0]).toMatchObject({ label: 'L', handler: 'test.any', payload: ['a'], at: 42 });
  });

  it('ignores a corrupt saved stack instead of failing', () => {
    const storage = fakeStorage();
    storage.setItem(UNDO_STORAGE_KEY, '{broken');
    expect(createUndoStore({ storage, now: () => 1 }).list()).toEqual([]);
  });
});
