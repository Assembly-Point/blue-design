import { describe, expect, it } from 'vitest';
import type { StoredBindings } from './shortcutStore';
import { newest, syncShortcuts } from './shortcutSync';

/** Minimal stand-in for GET/PUT /docs/:id: one owner, last write wins by updatedAt. */
function fakeDocs(signedIn = true) {
  let doc: { id: string; name: string; data: string; updatedAt: number } | null = null;
  const fetchFn = (async (_url: string, init?: RequestInit) => {
    if (!signedIn) return new Response('{"error":"Not signed in"}', { status: 401 });
    if (init?.method === 'PUT') {
      const body = JSON.parse(String(init.body));
      if (!doc || body.updatedAt > doc.updatedAt) doc = body;
      return new Response(JSON.stringify(doc), { status: 200 });
    }
    if (!doc) return new Response('{"error":"Not found"}', { status: 404 });
    return new Response(JSON.stringify(doc), { status: 200 });
  }) as typeof fetch;
  return { fetchFn, get: () => doc };
}

const deps = (fetchFn: typeof fetch) => ({ fetch: fetchFn, base: '/design/api' });

describe('shortcut sync', () => {
  it('reports signed-out and keeps the device copy when not signed in', async () => {
    const { fetchFn } = fakeDocs(false);
    const local: StoredBindings = { updatedAt: 5, bindings: { palette: 'Ctrl+J' } };
    expect((await syncShortcuts('ana', local, deps(fetchFn))).status).toBe('signed-out');
  });

  it('pushes this device, then another device pulls the same bindings', async () => {
    const { fetchFn, get } = fakeDocs();
    const laptop: StoredBindings = { updatedAt: 100, bindings: { palette: 'Ctrl+J' } };
    expect((await syncShortcuts('ana', laptop, deps(fetchFn))).status).toBe('pushed');
    expect(get()).not.toBeNull();

    const phone: StoredBindings = { updatedAt: 0, bindings: {} };
    const pulled = await syncShortcuts('ana', phone, deps(fetchFn));
    expect(pulled.status).toBe('pulled');
    expect(pulled.bindings?.bindings.palette).toBe('Ctrl+J');
  });

  it('keeps the newest change: a newer local edit is pushed over an older remote', async () => {
    const { fetchFn } = fakeDocs();
    await syncShortcuts('ana', { updatedAt: 100, bindings: { palette: 'Ctrl+J' } }, deps(fetchFn));
    const newer: StoredBindings = { updatedAt: 200, bindings: { palette: 'Ctrl+L' } };
    expect((await syncShortcuts('ana', newer, deps(fetchFn))).status).toBe('pushed');
    const old: StoredBindings = { updatedAt: 150, bindings: { palette: 'Ctrl+J' } };
    expect((await syncShortcuts('ana', old, deps(fetchFn))).bindings?.bindings.palette).toBe(
      'Ctrl+L',
    );
  });

  it('keeps bindings of other profiles in the same document', async () => {
    const { fetchFn, get } = fakeDocs();
    await syncShortcuts('ana', { updatedAt: 1, bindings: { palette: 'Ctrl+J' } }, deps(fetchFn));
    await syncShortcuts('bob', { updatedAt: 2, bindings: { palette: 'Ctrl+B' } }, deps(fetchFn));
    const map = JSON.parse(get()?.data ?? '{}');
    expect(map.ana.bindings.palette).toBe('Ctrl+J');
    expect(map.bob.bindings.palette).toBe('Ctrl+B');
  });

  it('newest() reports same when both sides carry the same change time', () => {
    expect(newest({ updatedAt: 3, bindings: {} }, { updatedAt: 3, bindings: {} })).toBe('same');
    expect(newest({ updatedAt: 0, bindings: {} })).toBe('same');
  });
});
