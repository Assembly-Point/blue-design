import { describe, expect, it } from 'vitest';
import { ApiError } from './api';
import { itemsTransport } from './items';
import { TransportError } from './sync';

const good = { id: 'a', title: 'Milk', done: false, rev: 1, updatedAt: 5 };

function fakeFetch(body: unknown, status = 200): typeof fetch {
  return (async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;
}

describe('itemsTransport response validation', () => {
  it('returns the list when every item matches the shared schema', async () => {
    const t = itemsTransport('/x', fakeFetch([good]));
    await expect(t.list()).resolves.toEqual([good]);
  });

  it('rejects a malformed list with a 422 naming the field', async () => {
    const t = itemsTransport('/x', fakeFetch([{ ...good, title: '' }]));
    const err = await t.list().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(422);
    expect((err as ApiError).message.startsWith('0.title:')).toBe(true);
  });

  it('rejects an update answer that is missing the revision', async () => {
    const { rev: _rev, ...noRev } = good;
    const t = itemsTransport('/x', fakeFetch(noRev));
    await expect(t.update('a', { done: true })).rejects.toBeInstanceOf(ApiError);
  });

  it('keeps the 204 remove path returning undefined', async () => {
    const f = (async () => new Response(null, { status: 204 })) as typeof fetch;
    await expect(itemsTransport('/x', f).remove('a')).resolves.toBeUndefined();
  });
});

describe('itemsTransport requests and failures', () => {
  it('sends the client id with a created item and returns the saved item', async () => {
    let sent: { url: string; method?: string; body?: string } | undefined;
    const f = (async (url: string, init?: RequestInit) => {
      sent = { url, method: init?.method, body: init?.body as string };
      return new Response(JSON.stringify(good), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;
    const created = await itemsTransport('/x', f).create('a', { title: 'Milk', done: false });
    expect(created).toEqual(good);
    expect(sent?.url).toBe('/x/items');
    expect(sent?.method).toBe('POST');
    expect(JSON.parse(sent?.body ?? '{}')).toEqual({ title: 'Milk', done: false, id: 'a' });
  });

  it('marks a 503 answer as worth retrying', async () => {
    const err = await itemsTransport('/x', fakeFetch({ error: 'down' }, 503))
      .list()
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TransportError);
    expect((err as TransportError).retryable).toBe(true);
  });

  it('marks a 429 answer as worth retrying', async () => {
    const err = await itemsTransport('/x', fakeFetch({ error: 'slow' }, 429))
      .remove('a')
      .catch((e: unknown) => e);
    expect((err as TransportError).retryable).toBe(true);
  });

  it('marks a 404 answer as a final rejection', async () => {
    const err = await itemsTransport('/x', fakeFetch({ error: 'gone' }, 404))
      .update('a', { done: true })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TransportError);
    expect((err as TransportError).retryable).toBe(false);
  });

  it('treats an unreachable network as worth retrying', async () => {
    const f = (async () => {
      throw new TypeError('fetch failed');
    }) as typeof fetch;
    const err = await itemsTransport('/x', f)
      .list()
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TransportError);
    expect((err as TransportError).retryable).toBe(true);
  });
});
