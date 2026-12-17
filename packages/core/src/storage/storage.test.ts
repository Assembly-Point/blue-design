import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  clearDatabases,
  clearRegistry,
  exportRegistered,
  listKeys,
  loadVersioned,
  memoryAdapter,
  onStorageIssue,
  registerDatabase,
  registerKey,
  saveVersioned,
  setDefaultAdapter,
  webAdapter,
  wipeRegistered,
} from './index';

const win = new EventTarget();
vi.stubGlobal('window', win);
const storageEvent = (key: string) =>
  win.dispatchEvent(Object.assign(new Event('storage'), { key }));

let ad: ReturnType<typeof memoryAdapter>;
beforeEach(() => {
  ad = memoryAdapter();
  setDefaultAdapter(ad);
  clearRegistry();
  clearDatabases();
});
afterEach(() => setDefaultAdapter(undefined));

describe('registerKey', () => {
  const def = {
    key: 't.prefs',
    version: 2,
    label: 'Test prefs',
    fallback: { n: 0 },
    schema: z.object({ n: z.number() }),
    migrate: (old: unknown, v: number) =>
      v < 2 ? { n: Number((old as { count?: number })?.count ?? 0) } : null,
  };

  it('round-trips through the envelope and validates', () => {
    const k = registerKey(def);
    expect(k.get()).toEqual({ n: 0 });
    expect(k.set({ n: 5 })).toBe(true);
    expect(JSON.parse(ad.getItem('t.prefs') ?? '')).toEqual({ v: 2, data: { n: 5 } });
    expect(k.get()).toEqual({ n: 5 });
    expect(k.set({ n: 'x' } as never)).toBe(false);
  });

  it('migrates an older envelope and rewrites it', () => {
    ad.setItem('t.prefs', JSON.stringify({ v: 1, data: { count: 7 } }));
    const k = registerKey(def);
    expect(k.get()).toEqual({ n: 7 });
    expect(JSON.parse(ad.getItem('t.prefs') ?? '').v).toBe(2);
  });

  it('migrates data that never had an envelope, and reads legacy keys', () => {
    ad.setItem('t.prefs', JSON.stringify({ count: 3 }));
    expect(registerKey(def).get()).toEqual({ n: 3 });
    ad.removeItem('t.prefs');
    ad.setItem('old.prefs', JSON.stringify({ count: 9 }));
    expect(registerKey({ ...def, legacyKeys: ['old.prefs'] }).get()).toEqual({ n: 9 });
    expect(ad.getItem('t.prefs')).not.toBeNull();
  });

  it('falls back on corrupt, invalid or newer data', () => {
    const k = registerKey(def);
    ad.setItem('t.prefs', '{oops');
    expect(k.get()).toEqual({ n: 0 });
    ad.setItem('t.prefs', JSON.stringify({ v: 2, data: { n: 'bad' } }));
    expect(k.get()).toEqual({ n: 0 });
    ad.setItem('t.prefs', JSON.stringify({ v: 9, data: { n: 4 } }));
    expect(k.get()).toEqual({ n: 0 });
  });

  it('supports bare string and json formats and key families', () => {
    const loc = registerKey({
      key: 'loc',
      version: 1,
      label: 'Locale',
      fallback: 'en',
      format: 'string',
    });
    expect(loc.get()).toBe('en');
    loc.set('fr');
    expect(ad.getItem('loc')).toBe('fr');
    const split = registerKey({
      key: 'split.',
      version: 1,
      label: 'Split',
      fallback: 50,
      format: 'json',
      prefix: true,
    });
    split.at('a').set(30);
    expect(ad.getItem('split.a')).toBe('30');
    expect(split.at('a').get()).toBe(30);
    expect(split.at('b').get()).toBe(50);
  });

  it('notifies subscribers on local writes and on cross-tab storage events', () => {
    const k = registerKey({ key: 'x', version: 1, label: 'x', fallback: 0 });
    const seen: [number, boolean][] = [];
    const off = k.subscribe((v, remote) => seen.push([v, remote]));
    k.set(1);
    ad.setItem('x', JSON.stringify({ v: 1, data: 2 }));
    storageEvent('x');
    storageEvent('other');
    off();
    k.set(3);
    expect(seen).toEqual([
      [1, false],
      [2, true],
    ]);
  });
});

describe('web adapter fallbacks', () => {
  const quota = () => Object.assign(new Error('full'), { name: 'QuotaExceededError' });

  it('keeps the value in memory and reports a quota error', () => {
    const real = {
      length: 0,
      key: () => null,
      getItem: () => null,
      removeItem: () => undefined,
      setItem: vi.fn(() => {
        throw quota();
      }),
    };
    vi.stubGlobal('localStorage', real);
    const issues: string[] = [];
    const off = onStorageIssue((i) => issues.push(i.kind));
    const a = webAdapter('localStorage');
    expect(a.setItem('k', 'v')).toBe(false);
    expect(a.getItem('k')).toBe('v');
    expect(a.key(0)).toBe('k');
    expect(issues).toEqual(['quota']);
    a.removeItem('k');
    expect(a.getItem('k')).toBeNull();
    off();
    vi.unstubAllGlobals();
  });

  it('works when storage access is denied (private mode, blocked cookies)', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('denied');
      },
    });
    const a = webAdapter('localStorage');
    expect(a.getItem('k')).toBeNull();
    expect(a.setItem('k', 'v')).toBe(false);
    expect(a.getItem('k')).toBe('v');
    // biome-ignore lint/suspicious/noExplicitAny: restore the jsdom property
    delete (globalThis as any).localStorage;
  });

  it('registered keys survive a full quota for the session', () => {
    setDefaultAdapter(webAdapter('localStorage'));
    vi.stubGlobal('localStorage', {
      length: 0,
      key: () => null,
      getItem: () => null,
      removeItem() {},
      setItem() {
        throw quota();
      },
    });
    const k = registerKey({ key: 'q', version: 1, label: 'q', fallback: 0 });
    expect(k.set(4)).toBe(false);
    expect(k.get()).toBe(4);
    vi.unstubAllGlobals();
  });
});

describe('export and delete cover the registry', () => {
  it('exports and wipes a newly registered key and family with no other code', async () => {
    registerKey({ key: 'a.old', version: 1, label: 'Old', fallback: 0 }).set(1);
    expect(Object.keys((await exportRegistered()).keys)).toEqual(['a.old']);
    const fam = registerKey({
      key: 'fam.',
      version: 1,
      label: 'Family',
      fallback: 0,
      prefix: true,
    });
    fam.at('1').set(1);
    fam.at('2').set(2);
    ad.setItem('unregistered', 'x');
    const exp = await exportRegistered();
    expect(Object.keys(exp.keys).sort()).toEqual(['a.old', 'fam.1', 'fam.2']);
    expect(exp.keys['fam.2']?.label).toBe('Family');
    expect(await wipeRegistered()).toEqual([]);
    expect(ad.getItem('a.old')).toBeNull();
    expect(ad.getItem('fam.1')).toBeNull();
    expect(ad.getItem('unregistered')).toBe('x');
  });

  it('skips non-exportable keys on export but still deletes them', async () => {
    registerKey({ key: 'secret', version: 1, label: 'Secret', fallback: 0, exportable: false }).set(
      1,
    );
    expect((await exportRegistered()).keys).toEqual({});
    await wipeRegistered();
    expect(ad.getItem('secret')).toBeNull();
  });

  it('exports and deletes registered databases', async () => {
    registerDatabase({ name: 'big', label: 'Big', read: () => ({ rows: [1] }) });
    registerDatabase({ name: 'gone', label: 'Gone', exportable: false });
    const deleted: string[] = [];
    const idb = {
      open: () => {
        throw new Error('unused');
      },
      deleteDatabase: (n: string) => {
        const req = {} as IDBOpenDBRequest;
        deleted.push(n);
        queueMicrotask(() => (req.onsuccess as () => void)());
        return req;
      },
    };
    expect((await exportRegistered({ idb })).databases).toEqual({
      big: { label: 'Big', value: { rows: [1] } },
    });
    expect(await wipeRegistered({ idb })).toEqual([]);
    expect(deleted.sort()).toEqual(['big', 'gone']);
  });

  it('lists registrations', () => {
    registerKey({ key: 'z', version: 1, label: 'Z', fallback: 0 });
    expect(listKeys().map((k) => k.key)).toEqual(['z']);
  });
});

describe('versioned helpers', () => {
  it('keep their behaviour', () => {
    expect(loadVersioned('v', 1, 'f')).toBe('f');
    expect(saveVersioned('v', 1, 'x')).toBe(true);
    expect(loadVersioned('v', 1, 'f')).toBe('x');
    expect(loadVersioned('v', 2, 'f', (old) => `m:${old}`)).toBe('m:x');
    expect(loadVersioned('v', 2, 'f')).toBe('f');
  });
});
