/**
 * sync.ts: the generic offline-first sync engine behind every list in the apps
 *
 * Context: Blue Design apps must keep working when the network drops (a phone in a metro tunnel), and
 * must feel instant when it is up. This engine is the shared answer: a Zustand store that
 * shows changes the moment they happen, keeps them in a persisted outbox, and sends them later.
 * The core idea is "prediction on top of confirmed data": `confirmed` is what the server last
 * said, `items` is `confirmed` with every queued change replayed on top, and the UI only reads `items`.
 * What it implements: add, update and remove (which queue an op and predict the result), refresh
 * (pull the server list, then replay the outbox), and flush (send the outbox, with exponential
 * backoff). Transport errors decide the retry: retryable ones wait and try again, a rejection
 * (4xx) is dropped with lastError set, so one bad edit can never block the whole queue.
 * Gotcha: state is persisted under `name`, so each list needs a unique name, and the storage
 * can be swapped in tests through the `storage` option.
 */
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { localAdapter } from './storage/adapters';
import { registerKey } from './storage/registry';

export interface Entity {
  id: string;
  rev: number;
  updatedAt: number;
}

/** What the engine needs from the network. Throw TransportError to say whether a retry makes sense. */
export interface Transport<T extends Entity, C, U> {
  list(): Promise<T[]>;
  create(id: string, input: C): Promise<T>;
  update(id: string, patch: U): Promise<T>;
  remove(id: string): Promise<void>;
}

/** retryable=true for network failures and 5xx; false for rejections (4xx) that retrying cannot fix. */
export class TransportError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
  }
}

type Op<C, U> =
  | { opId: string; kind: 'create'; id: string; input: C; attempts: number; nextAt: number }
  | { opId: string; kind: 'update'; id: string; patch: U; attempts: number; nextAt: number }
  | { opId: string; kind: 'remove'; id: string; attempts: number; nextAt: number };

export interface SyncState<T extends Entity, C, U> {
  /** What the UI shows: confirmed data plus every queued change applied on top (the prediction). */
  items: Record<string, T>;
  /** Last data the server confirmed. Rollback and reconciliation start from here. */
  confirmed: Record<string, T>;
  outbox: Op<C, U>[];
  online: boolean;
  syncing: boolean;
  lastError: string | null;
  lastSyncedAt: number | null;
}

export interface SyncActions<C, U> {
  add(input: C): string;
  update(id: string, patch: U): void;
  remove(id: string): void;
  /** Pull the server list, then replay queued changes on top of it. */
  refresh(): Promise<void>;
  /** Send queued changes now (respects backoff unless force is true). */
  flush(force?: boolean): Promise<void>;
  setOnline(online: boolean): void;
  isPending(id: string): boolean;
}

export type SyncStore<T extends Entity, C, U> = StoreApi<SyncState<T, C, U> & SyncActions<C, U>>;

export interface SyncOptions<T extends Entity, C, U> {
  /** Storage key, one per list. */
  name: string;
  transport: Transport<T, C, U>;
  /** Builds the predicted entity for a create, before the server answers. */
  predictCreate(id: string, input: C, now: number): T;
  /** Applies a patch to an entity locally. */
  predictUpdate(item: T, patch: U, now: number): T;
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  now?: () => number;
  newId?: () => string;
  baseDelayMs?: number;
  maxDelayMs?: number;
  /** Called when the server rejects a change and it was rolled back. */
  onRejected?: (message: string) => void;
}

const defaultId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Exponential backoff: base * 2^attempts, capped. */
export function backoffDelay(attempts: number, base = 500, max = 30_000): number {
  return Math.min(max, base * 2 ** attempts);
}

function replay<T extends Entity, C, U>(
  confirmed: Record<string, T>,
  outbox: Op<C, U>[],
  o: SyncOptions<T, C, U>,
  now: number,
): Record<string, T> {
  const items = { ...confirmed };
  for (const op of outbox) {
    if (op.kind === 'create') items[op.id] = o.predictCreate(op.id, op.input, now);
    else if (op.kind === 'update') {
      const cur = items[op.id];
      if (cur) items[op.id] = o.predictUpdate(cur, op.patch, now);
    } else delete items[op.id];
  }
  return items;
}

export function createSyncStore<T extends Entity, C, U>(o: SyncOptions<T, C, U>) {
  const now = o.now ?? Date.now;
  const newId = o.newId ?? defaultId;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;

  // zustand persist writes { state, version }; the registry makes the list exportable and deletable.
  registerKey({
    key: `apds:${o.name}`,
    version: 1,
    label: `Offline copy: ${o.name}`,
    fallback: null,
    format: 'json',
  });
  const store = createStore<SyncState<T, C, U> & SyncActions<C, U>>()(
    persist(
      (set, get) => {
        const schedule = () => {
          if (timer) clearTimeout(timer);
          const next = get().outbox[0];
          if (!next || !get().online) return;
          timer = setTimeout(() => void get().flush(), Math.max(0, next.nextAt - now()));
        };
        const enqueue = (op: Op<C, U>) => {
          const outbox = [...get().outbox, op];
          set({ outbox, items: replay(get().confirmed, outbox, o, now()) });
          void get().flush(true);
        };

        return {
          items: {},
          confirmed: {},
          outbox: [],
          online: true,
          syncing: false,
          lastError: null,
          lastSyncedAt: null,

          add(input) {
            const id = newId();
            enqueue({ opId: newId(), kind: 'create', id, input, attempts: 0, nextAt: 0 });
            return id;
          },
          update(id, patch) {
            if (!get().items[id]) return;
            enqueue({ opId: newId(), kind: 'update', id, patch, attempts: 0, nextAt: 0 });
          },
          remove(id) {
            if (!get().items[id]) return;
            enqueue({ opId: newId(), kind: 'remove', id, attempts: 0, nextAt: 0 });
          },
          isPending: (id) => get().outbox.some((op) => op.id === id),

          setOnline(online) {
            set({ online });
            if (online) void get().flush(true);
            else if (timer) clearTimeout(timer);
          },

          async refresh() {
            if (!get().online) return;
            try {
              const list = await o.transport.list();
              const confirmed: Record<string, T> = {};
              for (const item of list) confirmed[item.id] = item;
              set({
                confirmed,
                items: replay(confirmed, get().outbox, o, now()),
                lastSyncedAt: now(),
                lastError: null,
              });
            } catch (e) {
              set({ lastError: e instanceof Error ? e.message : String(e) });
            }
          },

          async flush(force = false) {
            if (running || !get().online) return;
            running = true;
            set({ syncing: true });
            try {
              for (;;) {
                const op = get().outbox[0];
                if (!op) break;
                if (!force && op.nextAt > now()) break;
                try {
                  await send(op);
                } catch (e) {
                  const retryable = !(e instanceof TransportError) || e.retryable;
                  const message = e instanceof Error ? e.message : String(e);
                  if (retryable) {
                    // Keep the prediction, wait, try again. Stop here to preserve order.
                    const [head, ...rest] = get().outbox;
                    if (head) {
                      const attempts = head.attempts + 1;
                      const delay = backoffDelay(attempts - 1, o.baseDelayMs, o.maxDelayMs);
                      set({
                        outbox: [{ ...head, attempts, nextAt: now() + delay }, ...rest],
                        lastError: message,
                      });
                    }
                    break;
                  }
                  // The server said no: drop the change and show the confirmed truth again.
                  const outbox = get().outbox.slice(1);
                  set({
                    outbox,
                    items: replay(get().confirmed, outbox, o, now()),
                    lastError: message,
                  });
                  o.onRejected?.(message);
                }
              }
            } finally {
              running = false;
              set({ syncing: false });
              schedule();
            }
          },
        };

        async function send(op: Op<C, U>) {
          const confirmed = { ...get().confirmed };
          if (op.kind === 'create') {
            const saved = await o.transport.create(op.id, op.input);
            confirmed[op.id] = saved;
          } else if (op.kind === 'update') {
            const saved = await o.transport.update(op.id, op.patch);
            confirmed[op.id] = saved;
          } else {
            await o.transport.remove(op.id);
            delete confirmed[op.id];
          }
          // Reconcile: the server answer replaces the prediction, later queued changes stay on top.
          const outbox = get().outbox.slice(1);
          set({
            confirmed,
            outbox,
            items: replay(confirmed, outbox, o, now()),
            lastError: null,
            lastSyncedAt: now(),
          });
        }
      },
      {
        name: `apds:${o.name}`,
        storage: createJSONStorage(() => o.storage ?? localAdapter()),
        partialize: (s) => ({ items: s.items, confirmed: s.confirmed, outbox: s.outbox }),
        onRehydrateStorage: () => (state) => {
          if (state?.outbox.length) void state.flush(true);
        },
      },
    ),
  );

  return store as SyncStore<T, C, U>;
}

/** Follows the browser's online/offline events. Returns a stop function. */
export function watchOnline(
  store: { getState(): { setOnline(online: boolean): void } },
  target: Pick<Window, 'addEventListener' | 'removeEventListener'> | undefined = (
    globalThis as { window?: Window }
  ).window,
  initial = typeof navigator === 'undefined' ? true : navigator.onLine,
): () => void {
  const state = store.getState();
  state.setOnline(initial);
  if (!target) return () => {};
  const on = () => state.setOnline(true);
  const off = () => state.setOnline(false);
  target.addEventListener('online', on);
  target.addEventListener('offline', off);
  return () => {
    target.removeEventListener('online', on);
    target.removeEventListener('offline', off);
  };
}

export function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}
