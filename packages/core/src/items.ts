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
  async function call<R>(path: string, init?: RequestInit): Promise<R> {
    let res: Response;
    try {
      res = await fetcher(`${base}${path}`, {
        ...init,
        headers: { 'content-type': 'application/json' },
      });
    } catch {
      throw new TransportError('Network unreachable', true);
    }
    if (res.ok) return (res.status === 204 ? undefined : await res.json()) as R;
    throw new TransportError(
      `Server answered ${res.status}`,
      res.status >= 500 || res.status === 429,
    );
  }
  return {
    // Server answers are untrusted too: check them against the shared schemas before the store sees them.
    list: async () => validate(ItemListSchema, await call<unknown>('/items')),
    create: async (id, input) =>
      validate(
        ItemSchema,
        await call<unknown>('/items', {
          method: 'POST',
          body: JSON.stringify({ ...input, id }),
        }),
      ),
    update: async (id, patch) =>
      validate(
        ItemSchema,
        await call<unknown>(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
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
