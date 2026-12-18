import {
  clearDatabases,
  clearRegistry,
  memoryAdapter,
  registerDatabase,
  registerKey,
  setDefaultAdapter,
} from '@blue-design/core/storage';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildExport, wipeAll } from './data-ops';

let ad: ReturnType<typeof memoryAdapter>;
beforeEach(() => {
  ad = memoryAdapter({ 'not.registered': 'keep' });
  setDefaultAdapter(ad);
  clearRegistry();
  clearDatabases();
});
afterEach(() => setDefaultAdapter(undefined));

describe('export all and delete all follow the registry', () => {
  it('a newly registered key and database are exported and deleted with no target listed', async () => {
    registerKey({ key: 'new.feature', version: 1, label: 'New feature', fallback: 0 }).set(42);
    registerKey({ key: 'rows.', version: 1, label: 'Rows', fallback: 0, prefix: true })
      .at('a')
      .set(1);
    registerDatabase({ name: 'big', label: 'Big', read: () => ({ docs: [1, 2] }) });

    const file = await buildExport('app', []);
    expect(Object.keys(file.registered?.keys ?? {}).sort()).toEqual(['new.feature', 'rows.a']);
    expect(file.registered?.keys['new.feature']).toEqual({
      label: 'New feature',
      value: { v: 1, data: 42 },
    });
    expect(file.registered?.databases.big?.value).toEqual({ docs: [1, 2] });

    const dropped: string[] = [];
    const fails = await wipeAll({ databases: [], localKeyPrefixes: [] }, () => {}, {
      deleteDb: async (n) => void dropped.push(n),
    });
    expect(fails).toEqual([]);
    expect(dropped).toEqual(['big']);
    expect(ad.getItem('new.feature')).toBeNull();
    expect(ad.getItem('rows.a')).toBeNull();
    expect(ad.getItem('not.registered')).toBe('keep');
  });
});
