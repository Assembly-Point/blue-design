/**
 * offline.ts: keeps saves safe when the network is gone, and sends them when it comes back
 *
 * Context: people work in trains, basements and planes. A save to the cloud or to Drive can fail, and the
 * work must not be lost in the meantime. This file wraps a remote target so every save is first written to
 * this device, and then sent. A document stays "pending" until the remote place confirms it.
 * What it implements: pendingDocs() lists the documents saved on this device that the remote has not yet
 * confirmed. createOfflineTarget() wraps a remote SaveTarget: each save is written locally (a pending entry
 * and an index of pending ids), then pushed remotely, and removed from pending only when the push succeeds.
 * flush() re-sends everything still pending and returns how many were confirmed, so the app can call it
 * when the connection returns.
 * Gotcha: the pending index and the documents live in the same storage as the other saves, under the
 * apds:pending: prefix, so clearing that prefix also clears the queue.
 */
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
