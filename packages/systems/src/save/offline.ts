import type { KeyValueStore } from './adapters';
import type { SaveDoc, SaveTarget } from './types';

const PENDING_PREFIX = 'apds:pending:';
const INDEX_KEY = 'apds:pending:index';

function readIndex(store: KeyValueStore): string[] {
  const raw = store.getItem(INDEX_KEY);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

function writeIndex(store: KeyValueStore, ids: string[]): void {
  store.setItem(INDEX_KEY, JSON.stringify(ids));
}

/** Documents saved on this device but not yet confirmed by the remote target. */
export function pendingDocs(store: KeyValueStore): SaveDoc[] {
  return readIndex(store).flatMap((id) => {
    const raw = store.getItem(PENDING_PREFIX + id);
    return raw ? [JSON.parse(raw) as SaveDoc] : [];
  });
}

export interface OfflineTarget extends SaveTarget {
  /** Re-send every pending document. Resolves with how many were confirmed. */
  flush(): Promise<number>;
}

/**
 * Offline-first wrapper around a remote target. Every save is written to the
 * device first, so a dropped connection never loses work. The copy stays
 * pending until the remote confirms it, and flush() (run on reconnect) sends
 * whatever is still waiting.
 */
export function createOfflineTarget(opts: {
  remote: SaveTarget;
  store: KeyValueStore;
  /** Subscribe to reconnect events; defaults to window 'online'. */
  onOnline?: (cb: () => void) => () => void;
}): OfflineTarget {
  const { remote, store } = opts;
  const onOnline =
    opts.onOnline ??
    ((cb: () => void) => {
      if (typeof window === 'undefined') return () => {};
      window.addEventListener('online', cb);
      return () => window.removeEventListener('online', cb);
    });

  const confirm = (id: string) => {
    store.setItem(PENDING_PREFIX + id, '');
    writeIndex(
      store,
      readIndex(store).filter((x) => x !== id),
    );
  };

  const target: OfflineTarget = {
    kind: remote.kind,
    label: remote.label,
    durability: remote.durability,
    async save(doc) {
      store.setItem(PENDING_PREFIX + doc.id, JSON.stringify(doc));
      const index = readIndex(store);
      if (!index.includes(doc.id)) writeIndex(store, [...index, doc.id]);
      await remote.save(doc);
      confirm(doc.id);
    },
    async load(id) {
      if (remote.load) {
        try {
          const fresh = await remote.load(id);
          if (fresh) return fresh;
        } catch {
          // Offline: fall through to the device copy.
        }
      }
      const raw = store.getItem(PENDING_PREFIX + id);
      return raw ? (JSON.parse(raw) as SaveDoc) : null;
    },
    async flush() {
      let sent = 0;
      for (const doc of pendingDocs(store)) {
        try {
          await remote.save(doc);
          confirm(doc.id);
          sent++;
        } catch {
          // Still offline or refused: keep it pending for the next flush.
        }
      }
      return sent;
    },
  };

  onOnline(() => {
    void target.flush();
  });
  return target;
}
