import { createSaveManager, type SaveDoc, type SaveTarget } from '@apds/systems';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAutosave } from './autosave';
import { exportSnapshotBlob, snapshotOf } from './saveSnapshot';

type Item = { id: string; text: string };

/** A minimal store: a current record plus listeners, like the demo's items store. */
function fakeItems() {
  let items: Record<string, Item> = {};
  const listeners = new Set<() => void>();
  return {
    get: () => items,
    set(next: Record<string, Item>) {
      items = next;
      for (const l of listeners) l();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

afterEach(() => vi.useRealTimers());

describe('autosave', () => {
  it('saves the list once the changes settle, and the target holds it', async () => {
    vi.useFakeTimers();
    const held: SaveDoc[] = [];
    const target: SaveTarget = {
      kind: 'local',
      label: 'This device',
      durability: 1,
      async save(doc) {
        held.push(doc);
      },
    };
    const manager = createSaveManager({ targets: [target] });
    const items = fakeItems();
    const dirty = vi.fn();
    const autosave = createAutosave({
      subscribe: (l) => items.subscribe(l),
      save: () =>
        manager.save({
          id: 'demo-items',
          name: 'demo-items',
          data: snapshotOf(items.get()),
          updatedAt: Date.now(),
        }),
      delayMs: 800,
      onDirty: dirty,
    });

    items.set({ a: { id: 'a', text: 'milk' } });
    expect(dirty).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(799);
    expect(held).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(1);
    expect(held).toHaveLength(1);
    expect(JSON.parse(held[0]?.data ?? 'null')).toEqual([{ id: 'a', text: 'milk' }]);
    expect(manager.store.getState().targets.local?.state).toBe('saved');
    autosave.dispose();
  });

  it('restarts the wait on each change, so only the last state is saved', async () => {
    vi.useFakeTimers();
    const saves: string[] = [];
    const items = fakeItems();
    const autosave = createAutosave({
      subscribe: (l) => items.subscribe(l),
      save: async () => {
        saves.push(snapshotOf(items.get()));
      },
      delayMs: 800,
    });
    items.set({ a: { id: 'a', text: 'a' } });
    await vi.advanceTimersByTimeAsync(500);
    items.set({ a: { id: 'a', text: 'ab' } });
    await vi.advanceTimersByTimeAsync(500);
    expect(saves).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(300);
    expect(saves).toEqual([JSON.stringify([{ id: 'a', text: 'ab' }])]);
    autosave.dispose();
  });
});

describe('export to a file', () => {
  it('produces a JSON file that parses back to the stored items', async () => {
    const items = { a: { id: 'a', text: 'milk' }, b: { id: 'b', text: 'eggs' } };
    const blob = exportSnapshotBlob(items);
    expect(blob.type).toBe('application/json');
    expect(JSON.parse(await blob.text())).toEqual(Object.values(items));
  });
});
