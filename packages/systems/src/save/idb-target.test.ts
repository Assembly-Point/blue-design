import type { IdbKeyValue } from '@blue-design/core/storage';
import { describe, expect, it } from 'vitest';
import { createIdbTarget } from './idb-target';

/** In-memory IdbKeyValue; `full` makes every write fail like a quota error does. */
function fakeKv(full = false): IdbKeyValue & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    async get<T>(key: string) {
      return data.get(key) as T | undefined;
    },
    async set(key, value) {
      if (full) return false;
      data.set(key, value);
      return true;
    },
    async remove(key) {
      data.delete(key);
    },
    async keys() {
      return [...data.keys()];
    },
  };
}

const doc = { id: 'demo-items', name: 'demo-items', data: '[{"id":"a"}]', updatedAt: 1 };

describe('createIdbTarget', () => {
  it('saves a document and loads it back after a reload', async () => {
    const kv = fakeKv();
    await createIdbTarget(kv).save(doc);
    expect(await createIdbTarget(kv).load?.('demo-items')).toEqual(doc);
  });

  it('returns null when nothing was saved', async () => {
    expect(await createIdbTarget(fakeKv()).load?.('missing')).toBeNull();
  });

  it('throws when IndexedDB refuses the write, so the status shows an error', async () => {
    await expect(createIdbTarget(fakeKv(true)).save(doc)).rejects.toThrow('IndexedDB write failed');
  });
});
