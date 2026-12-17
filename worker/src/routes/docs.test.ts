import { beforeEach, describe, expect, it } from 'vitest';
import { app, BASE } from '../app';
import type { SystemEnv } from '../lib/system/env';
import { createSession, SESSION_COOKIE } from '../lib/system/sessions';
import { fakeEnv } from '../lib/system/testing';

const ALICE = { sub: 'alice', email: 'alice@example.com', name: 'Alice', picture: null };
const BOB = { sub: 'bob', email: 'bob@example.com', name: 'Bob', picture: null };

let env: SystemEnv;
let aliceCookie = '';
let bobCookie = '';

function call(path: string, init: RequestInit = {}, cookie?: string) {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (cookie) headers.set('cookie', `${SESSION_COOKIE}=${cookie}`);
  return app.request(`${BASE}${path}`, { ...init, headers }, env);
}

function put(id: string, updatedAt: number, data: string, cookie = aliceCookie) {
  return call(
    `/docs/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify({ id, name: `${id}.json`, data, updatedAt }),
    },
    cookie,
  );
}

describe('/docs', () => {
  beforeEach(async () => {
    env = await fakeEnv();
    aliceCookie = (await createSession(env, ALICE, 'test-agent', undefined)).cookie;
    bobCookie = (await createSession(env, BOB, 'test-agent', undefined)).cookie;
  });

  it('answers 401 to every verb when no one is signed in', async () => {
    expect((await call('/docs/a')).status).toBe(401);
    expect((await put('a', 1, 'x', '')).status).toBe(401);
    expect((await call('/docs/a/versions')).status).toBe(401);
  });

  it('stores a document and returns it on GET', async () => {
    const saved = await put('list', 100, '[1,2]');
    expect(saved.status).toBe(200);
    expect(await saved.json()).toEqual({
      id: 'list',
      name: 'list.json',
      data: '[1,2]',
      updatedAt: 100,
    });
    const got = await call('/docs/list', {}, aliceCookie);
    expect(got.status).toBe(200);
    expect(await got.json()).toMatchObject({ data: '[1,2]', updatedAt: 100 });
  });

  it('never replaces a newer write with an older one', async () => {
    await put('list', 200, 'new');
    const older = await put('list', 100, 'old');
    expect(await older.json()).toMatchObject({ data: 'new', updatedAt: 200 });
  });

  it('answers 404 for a document that does not exist', async () => {
    expect((await call('/docs/missing', {}, aliceCookie)).status).toBe(404);
  });

  it('keeps documents private to their owner', async () => {
    await put('secret', 1, 'alice only');
    expect((await call('/docs/secret', {}, bobCookie)).status).toBe(404);
  });

  it('rejects a body whose id does not match the path', async () => {
    const res = await call(
      '/docs/a',
      { method: 'PUT', body: JSON.stringify({ id: 'b', name: 'b', data: 'x', updatedAt: 1 }) },
      aliceCookie,
    );
    expect(res.status).toBe(400);
  });

  describe('version history', () => {
    it('lists saves newest first with their size', async () => {
      await put('doc', 1, 'a');
      await put('doc', 2, 'abcd');
      const res = await call('/docs/doc/versions', {}, aliceCookie);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        versions: [
          { updatedAt: 2, name: 'doc.json', size: 4 },
          { updatedAt: 1, name: 'doc.json', size: 1 },
        ],
      });
    });

    it('keeps only the last 30 versions of a document', async () => {
      for (let t = 1; t <= 35; t++) await put('long', t, `v${t}`);
      const { versions } = (await (await call('/docs/long/versions', {}, aliceCookie)).json()) as {
        versions: { updatedAt: number }[];
      };
      expect(versions).toHaveLength(30);
      expect(versions[0]?.updatedAt).toBe(35);
      expect(versions.at(-1)?.updatedAt).toBe(6);
    });

    it('shows no versions to another account', async () => {
      await put('doc', 1, 'a');
      const res = await call('/docs/doc/versions', {}, bobCookie);
      expect(await res.json()).toEqual({ versions: [] });
    });
  });
});
