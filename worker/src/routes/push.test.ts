import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app, BASE } from '../app';
import { b64uToBytes, bytesToB64u } from '../lib/push/encrypt';
import { vapidAuthorization } from '../lib/push/vapid';
import type { SystemEnv } from '../lib/system/env';
import { fakeEnv } from '../lib/system/testing';
import { subscriptionKey } from './push';

let env: SystemEnv;
const ORIGIN = 'https://alderoberge.com';
const post = (path: string, body: unknown) =>
  app.request(
    `${ORIGIN}${BASE}/push${path}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
    env,
  );

const sub = {
  endpoint: 'https://push.example.test/send/abc123',
  keys: { p256dh: 'p256dh-key', auth: 'auth-key' },
};

beforeEach(async () => {
  env = await fakeEnv();
});

describe('POST /push/subscribe', () => {
  it('stores the subscription under a hashed key and answers ok', async () => {
    const res = await post('/subscribe', sub);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const stored = await env.CACHE.get(await subscriptionKey(sub.endpoint), 'json');
    expect(stored).toEqual(sub);
  });

  it('keeps the raw endpoint out of the key', async () => {
    const key = await subscriptionKey(sub.endpoint);
    expect(key.startsWith('push:sub:')).toBe(true);
    expect(key).not.toContain('push.example.test');
  });

  it('rejects a subscription without keys', async () => {
    const res = await post('/subscribe', { endpoint: sub.endpoint });
    expect(res.status).toBe(400);
  });
});

/* Route tests for the send side: a real P-256 pair signs the VAPID token, and fetch is faked per endpoint. */
async function vapidKeys() {
  const pair = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' } as const,
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const pub = new Uint8Array((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer);
  return {
    publicKey: bytesToB64u(pub),
    privateKey: (jwk as JsonWebKey).d as string,
    pair,
  };
}

describe('GET /push/key', () => {
  it('answers 503 when no VAPID public key is set', async () => {
    env = await fakeEnv();
    const res = await app.request(`${ORIGIN}${BASE}/push/key`, {}, env);
    expect(res.status).toBe(503);
  });

  it('answers the public key when it is set', async () => {
    const keys = await vapidKeys();
    env = await fakeEnv({ VAPID_PUBLIC_KEY: keys.publicKey });
    const res = await app.request(`${ORIGIN}${BASE}/push/key`, {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ publicKey: keys.publicKey });
  });
});

describe('POST /push/send', () => {
  const message = { title: 'Hello', body: 'World', url: '/design/' };
  const send = (token: string | null, body: unknown = message) =>
    app.request(
      `${ORIGIN}${BASE}/push/send`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(token === null ? {} : { authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(body),
      },
      env,
    );

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('answers 503 when push is not configured', async () => {
    env = await fakeEnv();
    expect((await send('admin-token')).status).toBe(503);
  });

  it('rejects a missing or wrong admin token', async () => {
    const keys = await vapidKeys();
    env = await fakeEnv({
      VAPID_PUBLIC_KEY: keys.publicKey,
      VAPID_PRIVATE_KEY: keys.privateKey,
      VAPID_SUBJECT: 'mailto:ops@example.test',
      PUSH_ADMIN_TOKEN: 'admin-token',
    });
    expect((await send(null)).status).toBe(401);
    expect((await send('admin-tokex')).status).toBe(401);
    expect((await send('admin-token-longer')).status).toBe(401);
  });

  it('sends to every subscription, drops the gone ones and counts the rest', async () => {
    const keys = await vapidKeys();
    env = await fakeEnv({
      VAPID_PUBLIC_KEY: keys.publicKey,
      VAPID_PRIVATE_KEY: keys.privateKey,
      VAPID_SUBJECT: 'mailto:ops@example.test',
      PUSH_ADMIN_TOKEN: 'admin-token',
    });
    const ua = await subscriptionKeysFor();
    const subs = {
      ok: { endpoint: 'https://push.example.test/ok', keys: ua },
      gone: { endpoint: 'https://push.example.test/gone', keys: ua },
      broken: { endpoint: 'https://push.example.test/broken', keys: ua },
    };
    for (const s of Object.values(subs)) {
      await env.CACHE.put(await subscriptionKey(s.endpoint), JSON.stringify(s));
    }

    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        calls.push({ url, init });
        const status = url.endsWith('/ok') ? 201 : url.endsWith('/gone') ? 410 : 500;
        return new Response(null, { status });
      }),
    );

    const res = await send('admin-token');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ sent: 1, removed: 1, failed: 1 });
    expect(calls.map((c) => c.url).sort()).toEqual(
      Object.values(subs)
        .map((s) => s.endpoint)
        .sort(),
    );

    const ok = calls.find((c) => c.url.endsWith('/ok'));
    const headers = ok?.init.headers as Record<string, string>;
    expect(headers['content-encoding']).toBe('aes128gcm');
    expect(headers.authorization).toMatch(/^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=/);
    expect(await env.CACHE.get(await subscriptionKey(subs.gone.endpoint))).toBeNull();
    expect(await env.CACHE.get(await subscriptionKey(subs.broken.endpoint), 'json')).toEqual(
      subs.broken,
    );
  });

  it('signs the VAPID token with the configured key', async () => {
    const keys = await vapidKeys();
    const auth = await vapidAuthorization(
      'https://push.example.test/x',
      {
        publicKey: keys.publicKey,
        privateKey: keys.privateKey,
        subject: 'mailto:ops@example.test',
      },
      1000,
    );
    const [header = '', claims = '', signature = ''] = auth
      .slice('vapid t='.length, auth.indexOf(', k='))
      .split('.');
    const valid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      keys.pair.publicKey,
      b64uToBytes(signature),
      new TextEncoder().encode(`${header}.${claims}`),
    );
    expect(valid).toBe(true);
    expect(JSON.parse(new TextDecoder().decode(b64uToBytes(claims)))).toEqual({
      aud: 'https://push.example.test',
      exp: 1000 + 12 * 60 * 60,
      sub: 'mailto:ops@example.test',
    });
  });
});

/** Subscription keys for a fake browser: a real P-256 point, and a 16-byte auth secret. */
async function subscriptionKeysFor() {
  const pair = (await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' } as const,
    true,
    ['deriveBits'],
  )) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer);
  return {
    p256dh: bytesToB64u(raw),
    auth: bytesToB64u(crypto.getRandomValues(new Uint8Array(16))),
  };
}
