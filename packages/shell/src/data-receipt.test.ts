import { describe, expect, it } from 'vitest';
import { wipeAll } from './data-ops';

describe('wipeAll receipt', () => {
  it('reports each database and local key it actually removed, and not the failed ones', async () => {
    const store = new Map<string, string>([
      ['ap.a', '1'],
      ['other', '2'],
    ]);
    const storage = {
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
      removeItem: (k: string) => void store.delete(k),
    };
    const removed: string[] = [];
    const fails = await wipeAll(
      { databases: ['good', 'bad'], localKeyPrefixes: ['ap.'] },
      () => {},
      {
        storage,
        deleteDb: async (n) => {
          if (n === 'bad') throw new Error('blocked');
        },
        onDeleted: (n) => removed.push(n),
      },
    );
    expect(fails).toEqual(['bad']);
    expect(removed).toEqual(['IndexedDB: good', 'Local: ap.a']);
    expect([...store.keys()]).toEqual(['other']);
  });
});
