/**
 * items.ts: a ready-made offline-first list of items, wired to the Worker's /items API
 *
 * Context: "items" is the demo entity of the APDS starter. It proves the whole data path
 * (Worker route, D1 table, shared schema, client cache) on the smallest possible shape:
 * an id, a title, a done flag, and the rev and updatedAt bookkeeping the sync engine needs.
 * What it implements: itemsTransport() is the fetch-based network side (list, create, update,
 * remove, with TransportError marking which failures are worth retrying). createItemSync() plugs
 * that transport into the generic sync engine in sync.ts and adds the prediction for new and
 * edited items, so the UI updates at once and reconciles when the server answers.
 * Gotcha: the API base defaults to '/design/api'; pass another base for a different host.
 */
import { ApiError, type ApiInit, createApiCall } from './api';
import { validate } from './validate';
import {
  type CreateItem,
  type Item,
  ItemListSchema,
  ItemSchema,
  type UpdateItem,
} from './schemas';
import { createSyncStore, type SyncOptions, type Transport, TransportError } from './sync';

/** fetch-based transport for the Worker's /items API. */
export function itemsTransport(
  base = '/design/api',
  fetcher: typeof fetch = (...a) => fetch(...a),
): Transport<Item, CreateItem, UpdateItem> {
  const api = createApiCall(base, fetcher);
  // Network failures and 5xx/429 are worth retrying; other 4xx are final rejections.
  async function call<R>(path: string, init?: ApiInit): Promise<R> {
    try {
      return await api<R>(path, init);
    } catch (e) {
      if (e instanceof ApiError)
        throw new TransportError(
          `Server answered ${e.status}`,
          e.status >= 500 || e.status === 429,
        );
      throw new TransportError('Network unreachable', true);
    }
  }
  return {
    // Server answers are untrusted too: check them against the shared schemas before the store sees them.
    list: async () => validate(ItemListSchema, await call<unknown>('/items')),
    create: async (id, input) =>
      validate(
        ItemSchema,
        await call<unknown>('/items', {
          method: 'POST',
          json: { ...input, id },
        }),
      ),
    update: async (id, patch) =>
      validate(
        ItemSchema,
        await call<unknown>(`/items/${id}`, { method: 'PATCH', json: patch }),
      ),
    remove: (id) => call<void>(`/items/${id}`, { method: 'DELETE' }),
  };
}

/** Ready-made offline-first list of items. */
export function createItemSync(
  opts: Partial<SyncOptions<Item, CreateItem, UpdateItem>> & { name?: string } = {},
) {
  return createSyncStore<Item, CreateItem, UpdateItem>({
    name: 'items',
    transport: itemsTransport(),
    predictCreate: (id, input, now) => ({
      id,
      title: input.title,
      done: input.done ?? false,
      rev: 0,
      updatedAt: now,
    }),
    predictUpdate: (item, patch, now) => ({ ...item, ...patch, updatedAt: now }),
    ...opts,
  });
}
