/**
 * storage.ts: saves small pieces of app state in the browser, with a version number on each one.
 *
 * Context: the shell remembers things between visits (the mixer, the feature flags, the theme and
 * so on). Browser storage can be full, blocked (private mode) or hold data from an older release,
 * so every read and write goes through these helpers.
 * What it implements: loadVersioned (returns the saved value only when its version matches, or the
 * fallback otherwise) and saveVersioned (writes the value with its version and reports success).
 * Gotcha: these helpers never throw. When storage is unavailable they keep the value in memory for
 * the current visit, so the app still works, but nothing survives a reload.
 */
const memory = new Map<string, string>();

function store(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // access denied
  }
  return {
    getItem: (k) => memory.get(k) ?? null,
    setItem: (k, v) => void memory.set(k, v),
    removeItem: (k) => void memory.delete(k),
  };
}

interface Envelope<T> {
  v: number;
  data: T;
}

export function loadVersioned<T>(
  key: string,
  version: number,
  fallback: T,
  migrate?: (old: unknown, oldVersion: number) => T | null,
): T {
  try {
    const raw = store().getItem(key);
    if (!raw) return fallback;
    const env = JSON.parse(raw) as Envelope<unknown>;
    if (env.v === version) return env.data as T;
    const moved = migrate?.(env.data, env.v);
    return moved ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveVersioned<T>(key: string, version: number, data: T): boolean {
  try {
    store().setItem(key, JSON.stringify({ v: version, data } satisfies Envelope<T>));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    store().removeItem(key);
  } catch {
    // ignore
  }
}
