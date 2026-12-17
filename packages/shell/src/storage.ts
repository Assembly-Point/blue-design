/** Versioned localStorage helpers. Never throw: private mode and quota errors fall back to memory. */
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
