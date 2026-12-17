import { describe, expect, it } from 'vitest';
import { ApiError } from './api';
import { itemsTransport } from './items';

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
