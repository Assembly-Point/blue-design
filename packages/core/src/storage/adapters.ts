/**
 * adapters.ts: the only place in Blue Design that touches localStorage or sessionStorage
 *
 * An adapter is a Storage-shaped object whose writes never throw. Private mode, blocked storage and a
 * full quota fall back to an in-memory copy, so the app keeps working for the session, and the problem
 * is reported once through onStorageIssue so the UI can say "not saved". Reads see the memory copy first.
 * scripts/check-storage.mjs fails the build on a raw `localStorage.` or `sessionStorage.` anywhere else.
 */

/** Superset of the Storage methods, so injected test doubles and real Storage both fit. */
export interface StorageAdapter {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  /** Returns false when the value is only held in memory (quota, private mode). Never throws. */
  setItem(key: string, value: string): boolean | undefined;
  removeItem(key: string): void;
}

export type StorageIssueKind = 'quota' | 'unavailable';
export interface StorageIssue {
  kind: StorageIssueKind;
  key: string;
}

const issueListeners = new Set<(issue: StorageIssue) => void>();

/** Called when a write could not reach durable storage. Returns the unsubscribe. */
export function onStorageIssue(fn: (issue: StorageIssue) => void): () => void {
  issueListeners.add(fn);
  return () => issueListeners.delete(fn);
}

function report(issue: StorageIssue): void {
  for (const fn of issueListeners) {
    try {
      fn(issue);
    } catch {
      // a listener must not break a save
    }
  }
}

/** True for the quota error in every browser (name, legacy code 22, Firefox code 1014). */
export function isQuotaError(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const x = e as { name?: string; code?: number };
  return (
    x.name === 'QuotaExceededError' ||
    x.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    x.code === 22 ||
    x.code === 1014
  );
}

/** A plain in-memory adapter: tests, and the fallback when no storage exists. */
export function memoryAdapter(initial: Record<string, string> = {}): StorageAdapter {
  const m = new Map(Object.entries(initial));
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => {
      m.set(k, v);
      return true;
    },
    removeItem: (k) => void m.delete(k),
  };
}

type Backend = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

/** Wraps a browser Storage (looked up on every call, so tests can stub it) with a memory fallback. */
export function webAdapter(area: 'localStorage' | 'sessionStorage'): StorageAdapter {
  const shadow = new Map<string, string>();
  let warned = false;

  const backend = (): Backend | null => {
    try {
      const b = (globalThis as unknown as Record<string, Backend | undefined>)[area];
      return b ?? null;
    } catch {
      return null; // access denied (blocked cookies, sandboxed iframe)
    }
  };

  const backendKeys = (): string[] => {
    const b = backend();
    const out: string[] = [];
    try {
      if (b) for (let i = 0; i < b.length; i++) out.push(b.key(i) as string);
    } catch {
      // unreadable: memory only
    }
    return out.filter((k) => typeof k === 'string');
  };

  const allKeys = (): string[] => [...new Set([...backendKeys(), ...shadow.keys()])];

  return {
    get length() {
      return allKeys().length;
    },
    key: (i) => allKeys()[i] ?? null,
    getItem(key) {
      const held = shadow.get(key);
      if (held !== undefined) return held;
      try {
        return backend()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      try {
        const b = backend();
        if (!b) throw new Error('no storage');
        b.setItem(key, value);
        shadow.delete(key);
        return true;
      } catch (e) {
        shadow.set(key, value);
        const kind: StorageIssueKind = isQuotaError(e) ? 'quota' : 'unavailable';
        if (kind === 'quota' || !warned) report({ kind, key });
        warned = kind === 'unavailable';
        return false;
      }
    },
    removeItem(key) {
      shadow.delete(key);
      try {
        backend()?.removeItem(key);
      } catch {
        // ignore
      }
    },
  };
}

let local: StorageAdapter | undefined;
let session: StorageAdapter | undefined;
let override: StorageAdapter | undefined;

/** The adapter every registered key uses unless it asks for sessionStorage. */
export function localAdapter(): StorageAdapter {
  if (override) return override;
  local ??= webAdapter('localStorage');
  return local;
}

export function sessionAdapter(): StorageAdapter {
  session ??= webAdapter('sessionStorage');
  return session;
}

/** Tests: route every registered key to an adapter (pass undefined to go back to localStorage). */
export function setDefaultAdapter(adapter: StorageAdapter | undefined): void {
  override = adapter;
}

/** All keys of an adapter. */
export function adapterKeys(a: StorageAdapter): string[] {
  const out: string[] = [];
  for (let i = 0; i < a.length; i++) {
    const k = a.key(i);
    if (k !== null) out.push(k);
  }
  return out;
}
