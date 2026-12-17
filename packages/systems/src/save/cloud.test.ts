import { describe, expect, it } from 'vitest';
import { createCloudTarget } from './adapters';
import { NeedsAccessError, type SaveDoc } from './types';

const doc: SaveDoc = { id: 'a b', name: 'list', data: '{"x":1}', updatedAt: 42 };

/** Records each call and answers with the given status. */
function fake(status: number, body?: unknown) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  };
  return { calls, fetcher };
}

describe('cloud save target', () => {
  it('PUTs the document to /docs/:id with the id encoded', async () => {
    const { calls, fetcher } = fake(200, doc);
    await createCloudTarget({ baseUrl: '/design/api', fetcher }).save(doc);
    expect(calls[0]?.url).toBe('/design/api/docs/a%20b');
    expect(calls[0]?.init?.method).toBe('PUT');
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual(doc);
  });

  it('asks the user to sign in on 401 and 403', async () => {
    for (const status of [401, 403]) {
      const target = createCloudTarget({ baseUrl: '', fetcher: fake(status).fetcher });
      await expect(target.save(doc)).rejects.toBeInstanceOf(NeedsAccessError);
    }
  });

  it('reports other failures as errors', async () => {
    const target = createCloudTarget({ baseUrl: '', fetcher: fake(500).fetcher });
    await expect(target.save(doc)).rejects.toThrow('Save failed: 500');
  });

  it('loads a saved document, or null when there is none', async () => {
    const found = createCloudTarget({ baseUrl: '', fetcher: fake(200, doc).fetcher });
    expect(await found.load?.(doc.id)).toEqual(doc);
    const missing = createCloudTarget({ baseUrl: '', fetcher: fake(404).fetcher });
    expect(await missing.load?.(doc.id)).toBeNull();
  });
});
