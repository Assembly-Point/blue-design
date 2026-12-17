import type { CreateItem, Item, UpdateItem } from './schemas';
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
    list: () => call<Item[]>('/items'),
    create: (id, input) =>
      call<Item>('/items', { method: 'POST', body: JSON.stringify({ ...input, id }) }),
    update: (id, patch) =>
      call<Item>(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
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
