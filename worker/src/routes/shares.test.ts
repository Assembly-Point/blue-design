import { beforeEach, describe, expect, it } from 'vitest';
import { app, BASE } from '../app';
import type { SystemEnv } from '../lib/system/env';
import { fakeEnv } from '../lib/system/testing';
import { cleanItems, shareSummary } from './shares';

let env: SystemEnv;

function call(path: string, init: RequestInit = {}, key?: string) {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (key) headers.set('x-share-key', key);
  return app.request(`${BASE}/shares${path}`, { ...init, headers }, env);
}

const view = {
  title: 'Before the move',
  items: [
    {
      id: 'p',
      title: 'Packing',
      secret: 'dropped',
      children: [
        { id: 'a', title: 'Books', done: true, estimate: 60 },
        { id: 'b', title: 'Kitchen', progress: 0.5, estimate: 60 },
      ],
    },
  ],
};

async function create() {
  const res = await call('', { method: 'POST', body: JSON.stringify({ view }) });
  expect(res.status).toBe(201);
  return (await res.json()) as { id: string; key: string };
}

describe('/shares', () => {
  beforeEach(async () => {
    env = await fakeEnv();
  });

  it('publishes a view that anyone can read, without unknown fields', async () => {
    const { id } = await create();
    const res = await call(`/${id}`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      view: { title: string; items: Array<Record<string, unknown>> };
    };
    expect(body.view.title).toBe('Before the move');
    expect(body.view.items[0]?.secret).toBeUndefined();
    expect(body.view.items[0]?.children).toHaveLength(2);
  });

  it('lets only the key holder replace or delete it', async () => {
    const { id, key } = await create();
    const next = JSON.stringify({ view: { ...view, title: 'Almost there' } });
    expect((await call(`/${id}`, { method: 'PUT', body: next }, 'x'.repeat(32))).status).toBe(403);
    expect((await call(`/${id}`, { method: 'PUT', body: next }, key)).status).toBe(200);
    expect(((await (await call(`/${id}`)).json()) as { view: { title: string } }).view.title).toBe(
      'Almost there',
    );
    expect((await call(`/${id}`, { method: 'DELETE' }, 'y'.repeat(32))).status).toBe(403);
    expect((await call(`/${id}`, { method: 'DELETE' }, key)).status).toBe(204);
    expect((await call(`/${id}`)).status).toBe(404);
  });

  it('summarises a view for the link preview', async () => {
    const { id } = await create();
    expect(await shareSummary(env, id)).toEqual({ title: 'Before the move', percent: 75 });
    expect(await shareSummary(env, 'nope!')).toBeNull();
  });
});

describe('cleanItems', () => {
  it('drops untitled nodes, clamps progress and caps depth', () => {
    let deep: Record<string, unknown> = { id: 'leaf', title: 'leaf' };
    for (let i = 0; i < 10; i++) deep = { id: `n${i}`, title: `n${i}`, children: [deep] };
    const out = cleanItems([{ title: '' }, { id: 'x', title: 'x', progress: 9 }, deep]);
    expect(out[0]).toEqual({ id: 'x', title: 'x', progress: 1 });
    let depth = 0;
    let node = out[1];
    while (node?.children) {
      depth++;
      node = node.children[0];
    }
    expect(depth).toBe(5);
  });
});
