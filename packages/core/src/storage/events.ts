/**
 * events.ts: change notifications for stored keys, in one place
 *
 * Same-tab writes call notifyKey(). Other tabs arrive through the browser `storage` event, which one
 * shared listener turns into the same notification. Subscribers match an exact key or a key prefix.
 */

export interface KeyChange {
  key: string;
  /** True when the change came from another tab. */
  remote: boolean;
}

interface Sub {
  match: string;
  prefix: boolean;
  fn: (c: KeyChange) => void;
}

const subs = new Set<Sub>();
let attached = false;

function dispatch(c: KeyChange): void {
  for (const s of [...subs]) {
    if (s.prefix ? c.key.startsWith(s.match) : c.key === s.match) {
      try {
        s.fn(c);
      } catch {
        // one bad subscriber must not block the others
      }
    }
  }
}

function attach(): void {
  if (attached || typeof window === 'undefined') return;
  attached = true;
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key === null) {
      // storage.clear() in another tab: everything changed
      for (const s of [...subs]) dispatch({ key: s.match, remote: true });
      return;
    }
    dispatch({ key: e.key, remote: true });
  });
}

/** Tell subscribers a key changed in this tab. */
export function notifyKey(key: string): void {
  dispatch({ key, remote: false });
}

/** Watch a key (or every key starting with `match` when prefix is true). Returns the unsubscribe. */
export function watchKey(match: string, fn: (c: KeyChange) => void, prefix = false): () => void {
  attach();
  const s: Sub = { match, prefix, fn };
  subs.add(s);
  return () => subs.delete(s);
}
