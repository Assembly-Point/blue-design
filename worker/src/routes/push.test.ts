import { beforeEach, describe, expect, it } from 'vitest';
import { app, BASE } from '../app';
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
