import { OpenAPIHono } from '@hono/zod-openapi';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SystemEnv } from '../../lib/system/env';
import { createSession } from '../../lib/system/sessions';
import { recordSignIn } from '../../lib/system/sign-ins';
import { fakeEnv } from '../../lib/system/testing';
import { systemRoutes } from './index';

const ORIGIN = 'https://alderoberge.com';
const ALEX = { sub: 'sub-alex', email: 'alex@example.com', name: 'Alex', picture: null };
const CHROME_WIN = 'Mozilla/5.0 (Windows NT 10.0) Chrome/120.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Version/17.0 Mobile/15E148 Safari/604.1';

let env: SystemEnv;
let app: OpenAPIHono<{ Bindings: SystemEnv }>;

const call = (path: string, init: RequestInit = {}, cookie = '') =>
  app.request(
    `${ORIGIN}/design/api${path}`,
    { ...init, headers: { ...(init.headers as object), ...(cookie ? { cookie } : {}) } },
    env,
  );

/** A signed-in browser: a real session row and the cookie that points at it. */
async function signedIn(identity = ALEX, nowMs = Date.now()) {
  const { cookie } = await createSession(env, identity, CHROME_WIN, undefined, nowMs);
  return `apds_session=${cookie}`;
}

beforeEach(async () => {
  env = await fakeEnv();
  app = new OpenAPIHono<{ Bindings: SystemEnv }>().basePath('/design/api');
  app.route('/', systemRoutes);
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}', { status: 200 })),
  );
});

describe('sign-in history', () => {
  it('401s when signed out', async () => {
    expect((await call('/account/sign-ins')).status).toBe(401);
    expect((await call('/account/connections')).status).toBe(401);
  });

  it('does not flag the first sign-in ever, but flags a sign-in from a new device', async () => {
    await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-laptop-0001',
      userAgent: CHROME_WIN,
      ip: '203.0.113.7',
      nowMs: 1_000,
    });
    const cookie = await signedIn();
    const first = (await (await call('/account/sign-ins', {}, cookie)).json()) as {
      signIns: { isNewDevice: boolean }[];
      alert: boolean;
    };
    expect(first.signIns[0]?.isNewDevice).toBe(false);
    expect(first.alert).toBe(false);

    await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-phone-0002',
      userAgent: IPHONE,
      ip: '203.0.113.8',
      nowMs: 2_000,
    });
    const body = (await (await call('/account/sign-ins', {}, cookie)).json()) as {
      signIns: { id: string; device: string; isNewDevice: boolean; at: number }[];
      alert: boolean;
      alertId: string | null;
    };
    expect(body.signIns).toHaveLength(2);
    expect(body.signIns[0]).toMatchObject({
      device: 'Safari on iOS',
      isNewDevice: true,
      at: 2_000,
    });
    expect(body.alert).toBe(true);
    expect(body.alertId).toBe(body.signIns[0]?.id ?? null);
  });

  it('does not flag a return from a device already seen', async () => {
    await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-laptop-0001',
      userAgent: CHROME_WIN,
      ip: null,
      nowMs: 1,
    });
    await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-phone-0002',
      userAgent: IPHONE,
      ip: null,
      nowMs: 2,
    });
    const r = await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-laptop-0001',
      userAgent: CHROME_WIN,
      ip: null,
      nowMs: 3,
    });
    expect(r.isNewDevice).toBe(false);
  });

  it('stores a SHA-256 of the IP, never the address', async () => {
    await recordSignIn(env, {
      sub: ALEX.sub,
      deviceId: 'device-laptop-0001',
      userAgent: CHROME_WIN,
      ip: '203.0.113.7',
      nowMs: 1,
    });
    const { results } = await env.DB.prepare('SELECT ip_hash FROM sign_in_events').all<{
      ip_hash: string;
    }>();
    expect(results[0]?.ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(results[0]?.ip_hash).not.toContain('203.0.113.7');
  });

  it('returns only the signed-in account rows, newest first, capped at 50', async () => {
    for (let i = 0; i < 55; i++) {
      await recordSignIn(env, {
        sub: ALEX.sub,
        deviceId: 'device-laptop-0001',
        userAgent: CHROME_WIN,
        ip: null,
        nowMs: 1_000 + i,
      });
    }
    await recordSignIn(env, {
      sub: 'sub-other',
      deviceId: 'device-other-0009',
      userAgent: CHROME_WIN,
      ip: null,
      nowMs: 9_999,
    });
    const body = (await (await call('/account/sign-ins', {}, await signedIn())).json()) as {
      signIns: { at: number }[];
    };
    expect(body.signIns).toHaveLength(50);
    expect(body.signIns[0]?.at).toBe(1_054);
    expect(body.signIns.some((s) => s.at === 9_999)).toBe(false);
  });
});

describe('connected services', () => {
  it('lists the Google sign-in with its scopes', async () => {
    const body = (await (await call('/account/connections', {}, await signedIn())).json()) as {
      connections: { id: string; name: string; scopes: string[] }[];
    };
    expect(body.connections).toEqual([
      expect.objectContaining({
        id: 'google',
        name: 'Google',
        scopes: ['openid', 'email', 'profile'],
      }),
    ]);
  });

  it('disconnects Google: signs every session out and refuses unknown ids', async () => {
    const cookie = await signedIn();
    expect((await call('/account/connections/nope', { method: 'DELETE' }, cookie)).status).toBe(
      404,
    );
    const res = await call('/account/connections/google', { method: 'DELETE' }, cookie);
    expect(res.status).toBe(200);
    expect((await call('/account/connections', {}, cookie)).status).toBe(401);
  });

  it('401s the disconnect when signed out', async () => {
    expect((await call('/account/connections/google', { method: 'DELETE' })).status).toBe(401);
  });
});
