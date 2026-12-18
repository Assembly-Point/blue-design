import { describe, expect, it } from 'vitest';
import { createGoogleDriveApi } from './drive-api';

/** Records each request and answers with the next queued JSON body (or text) and status. */
function fakeFetch(answers: { status?: number; json?: unknown; text?: string }[]) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const a = answers.shift() ?? { status: 200, json: {} };
    const body = a.text ?? JSON.stringify(a.json ?? {});
    return new Response(body, { status: a.status ?? 200 });
  };
  return { calls, fetcher };
}

const api = (fetcher: (u: string, i?: RequestInit) => Promise<Response>) =>
  createGoogleDriveApi({ token: () => 'tok', fetcher });

describe('Google Drive API port', () => {
  it('finds the app file by name with the bearer token', async () => {
    const { calls, fetcher } = fakeFetch([{ json: { files: [{ id: 'f1', name: 'a' }] } }]);
    const file = await api(fetcher).find("it's a");
    expect(file).toEqual({ id: 'f1', name: 'a' });
    expect(calls[0]?.url).toContain('spaces=drive');
    expect(calls[0]?.url).toContain(encodeURIComponent("name = 'it\\'s a'"));
    const headers = (calls[0]?.init?.headers ?? {}) as Record<string, string>;
    expect(headers.authorization).toBe('Bearer tok');
  });

  it('returns null when no file matches', async () => {
    const { fetcher } = fakeFetch([{ json: { files: [] } }]);
    expect(await api(fetcher).find('none')).toBeNull();
  });

  it('creates a file with a multipart body and the app property', async () => {
    const { calls, fetcher } = fakeFetch([{ json: { id: 'new', name: 'doc' } }]);
    const created = await api(fetcher).create('doc', '{"x":1}', { apds: '1' });
    expect(created.id).toBe('new');
    expect(calls[0]?.init?.method).toBe('POST');
    const body = String(calls[0]?.init?.body);
    expect(body).toContain('"apds":"1"');
    expect(body).toContain('{"x":1}');
  });

  it('updates a file with PATCH on its id', async () => {
    const { calls, fetcher } = fakeFetch([{ json: { id: 'f9', name: 'doc' } }]);
    await api(fetcher).update('f9', 'body', { apds: '1' });
    expect(calls[0]?.init?.method).toBe('PATCH');
    expect(calls[0]?.url).toContain('/files/f9?');
  });

  it('reads the file content', async () => {
    const { fetcher } = fakeFetch([{ text: 'hello' }]);
    expect(await api(fetcher).read('f1')).toBe('hello');
  });

  it('throws on a non-2xx answer so the save can show an error', async () => {
    const { fetcher } = fakeFetch([{ status: 500, text: 'boom' }]);
    await expect(api(fetcher).read('f1')).rejects.toThrow('500');
  });

  it('lists the app JSON files newest first, 20 at a time', async () => {
    const { calls, fetcher } = fakeFetch([
      { json: { files: [{ id: 'a', name: 'a.json', modifiedTime: 't' }] } },
    ]);
    const files = await api(fetcher).listFiles?.();
    expect(files).toEqual([{ id: 'a', name: 'a.json', modifiedTime: 't' }]);
    const url = decodeURIComponent(calls[0]?.url ?? '');
    expect(url).toContain("mimeType = 'application/json' and trashed = false");
    expect(url).toContain("appProperties has { key='apds' and value='1' }");
    expect(url).toContain('pageSize=20');
    expect(url).toContain('orderBy=modifiedTime desc');
  });

  it('marks created files with the apds app property', async () => {
    const { calls, fetcher } = fakeFetch([{ json: { id: 'n', name: 'doc' } }]);
    await api(fetcher).create('doc', '[]', { docId: 'd1' });
    const body = String(calls[0]?.init?.body);
    expect(body).toContain('"apds":"1"');
    expect(body).toContain('"docId":"d1"');
  });
});
