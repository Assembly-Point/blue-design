import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app, BASE } from './app';
import type { SystemEnv } from './lib/system/env';
import { createSession } from './lib/system/sessions';
import { fakeEnv } from './lib/system/testing';

let env: SystemEnv;
const ORIGIN = 'https://alderoberge.com';
const call = (path: string, init: RequestInit = {}) =>
  app.request(`${ORIGIN}${BASE}${path}`, init, env);

beforeEach(async () => {
  env = await fakeEnv();
});

interface Spec {
  paths: Record<string, Record<string, { responses?: unknown; tags?: string[] }>>;
}

describe('OpenAPI completeness', () => {
  it('documents every mounted route, with a response schema and a tag', async () => {
    const spec = (await (await call('/openapi.json')).json()) as Spec;
    // Hono's own list of handlers, minus middleware (method ALL) and the two doc endpoints.
    const mounted = app.routes
      .filter((r) => r.method !== 'ALL')
      .map((r) => ({ method: r.method.toLowerCase(), path: r.path }))
      .filter((r) => !/\/(openapi\.json|docs)$/.test(r.path))
      .map((r) => ({
        ...r,
        path: r.path.replace(/:([A-Za-z]+)/g, '{$1}').replace(/\/$/, '') || '/',
      }));
    expect(mounted.length).toBeGreaterThan(20);
    const missing = mounted.filter((r) => !spec.paths[r.path]?.[r.method]);
    expect(missing, 'mounted but absent from the OpenAPI spec').toEqual([]);
    for (const r of mounted) {
      const op = spec.paths[r.path]?.[r.method];
      expect(op?.responses, `${r.method} ${r.path} has no responses`).toBeTruthy();
      expect(op?.tags?.length, `${r.method} ${r.path} has no tag`).toBeGreaterThan(0);
    }
  });
});

describe('security headers and CORS', () => {
  it('sets the hardening headers on every API answer', async () => {
    const res = await call('/nope');
    expect(res.status).toBe(404);
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  });

  it('is same-origin by default: a foreign origin gets no CORS grant, preflight refused', async () => {
    const res = await call('/roadmap', { headers: { origin: 'https://evil.test' } });
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    const pre = await call('/roadmap', {
      method: 'OPTIONS',
      headers: { origin: 'https://evil.test' },
    });
    expect(pre.status).toBe(403);
  });

  it('grants CORS only to origins on ALLOWED_ORIGINS', async () => {
    env = await fakeEnv({ ALLOWED_ORIGINS: 'https://friend.test' });
    const ok = await call('/roadmap', { headers: { origin: 'https://friend.test' } });
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://friend.test');
    const no = await call('/roadmap', { headers: { origin: 'https://evil.test' } });
    expect(no.headers.get('access-control-allow-origin')).toBeNull();
  });
});

describe('CSRF', () => {
  const body = (b: unknown) => ({
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(b),
  });
  it('refuses a write from a foreign Origin on every router', async () => {
    const evil = { origin: 'https://evil.test', 'content-type': 'application/json' };
    for (const [path, method] of [
      ['/items', 'POST'],
      ['/vetos', 'POST'],
      ['/auth/logout', 'POST'],
      ['/account/sessions/revoke-all', 'POST'],
      ['/roadmap/x/vote', 'PUT'],
      ['/roadmap/x', 'PATCH'],
    ] as const) {
      const res = await call(path, { method, headers: evil, body: '{}' });
      expect(res.status, `${method} ${path}`).toBe(403);
    }
  });
  it('refuses a browser-flagged cross-site write without Origin', async () => {
    const res = await call('/items', {
      ...body({ title: 'x' }),
      headers: { 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' },
    });
    expect(res.status).toBe(403);
  });
  it('keeps the vetos write admin-only', async () => {
    const res = await call('/vetos', {
      ...body({ decisions: [{ id: 'a', kind: 'variant', verdict: null, updatedAt: 1 }] }),
      headers: { origin: ORIGIN, 'content-type': 'application/json' },
    });
    expect(res.status).toBe(401);
  });
});

describe('vetos write access', () => {
  const decision = { id: 'a', kind: 'variant', verdict: null, comment: '', updatedAt: 1 };
  const write = async (email: string) => {
    env = await fakeEnv({ ADMIN_EMAILS: 'owner@x.test' });
    const ddl = readFileSync(new URL('../migrations/0100_vetos.sql', import.meta.url), 'utf8');
    await env.DB.prepare(ddl).run();
    const { cookie } = await createSession(
      env,
      { sub: email, email, name: 'T', picture: null },
      null,
      undefined,
    );
    return call('/vetos', {
      method: 'POST',
      headers: { origin: ORIGIN, 'content-type': 'application/json', cookie: `apds_session=${cookie}` },
      body: JSON.stringify({ decisions: [decision] }),
    });
  };
  it('refuses a signed-in visitor who is not on the admin list', async () => {
    expect((await write('visitor@x.test')).status).toBe(403);
  });
  it('stores the decisions of the owner and shows them in the list', async () => {
    const res = await write('owner@x.test');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ saved: 1 });
    const list = (await (await call('/vetos')).json()) as { decisions: { id: string }[] };
    expect(list.decisions.map((d) => d.id)).toEqual(['a']);
  });
});

describe('rate limiting', () => {
  // Freeze the clock so a window boundary cannot fall in the middle of a test.
  beforeEach(
    () => void vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2026, 11, 17, 12, 0, 5) }),
  );
  afterEach(() => void vi.useRealTimers());
  it('trips on the vote route after 60 calls a minute, with Retry-After', async () => {
    const vote = () =>
      call('/roadmap/missing/vote', {
        method: 'PUT',
        headers: {
          origin: ORIGIN,
          'content-type': 'application/json',
          'cf-connecting-ip': '1.2.3.4',
        },
        body: '{"voted":true}',
      });
    for (let i = 0; i < 60; i++) expect((await vote()).status).toBe(404);
    const tripped = await vote();
    expect(tripped.status).toBe(429);
    expect(Number(tripped.headers.get('retry-after'))).toBeGreaterThan(0);
  });
  it('trips on the auth routes, per client IP', async () => {
    const login = (ip: string) => call('/auth/me', { headers: { 'cf-connecting-ip': ip } });
    for (let i = 0; i < 30; i++) expect((await login('9.9.9.9')).status).toBe(200);
    expect((await login('9.9.9.9')).status).toBe(429);
    expect((await login('8.8.8.8')).status).toBe(200);
  });
});
