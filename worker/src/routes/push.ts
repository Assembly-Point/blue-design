/**
 * push.ts: stores and removes Web Push subscriptions from browsers
 * When a person allows notifications, the browser gives the site a subscription, and this file saves it on the server.
 * SubscriptionSchema validates the endpoint and keys exactly as the browser's PushManager returns them.
 * subscriptionKey hashes the endpoint, so the stored key is short and stable and the raw endpoint is never used as an id.
 * The route stores the subscription and answers with a small OK body.
 * POST /send (admin token) encrypts a message per subscription and pushes it; GET /key shares the VAPID public key.
 */

import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { encryptPayload } from '../lib/push/encrypt';
import { vapidAuthorization } from '../lib/push/vapid';
import { json } from './common';

/** Web Push subscription as the browser's PushManager returns it (toJSON form). */
const SubscriptionSchema = z.object({
  endpoint: z.string().url().max(2048),
  keys: z.object({ p256dh: z.string().min(1).max(256), auth: z.string().min(1).max(256) }),
});
const OkSchema = z.object({ ok: z.literal(true) });

export const push = new OpenAPIHono<{ Bindings: Env }>();
const tags = ['Push'];

/** KV key per endpoint: the endpoint URL is long and private, so store its SHA-256 instead. */
export async function subscriptionKey(endpoint: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `push:sub:${hex}`;
}

push.openapi(
  createRoute({
    method: 'post',
    path: '/subscribe',
    tags,
    summary: 'Store a Web Push subscription (idempotent per endpoint)',
    request: { body: { required: true, ...json(SubscriptionSchema) } },
    responses: { 200: { description: 'Stored', ...json(OkSchema) } },
  }),
  async (c) => {
    const sub = c.req.valid('json');
    await c.env.CACHE.put(await subscriptionKey(sub.endpoint), JSON.stringify(sub));
    return c.json({ ok: true as const }, 200);
  },
);

push.openapi(
  createRoute({
    method: 'post',
    path: '/unsubscribe',
    tags,
    summary: 'Forget a Web Push subscription',
    request: { body: { required: true, ...json(SubscriptionSchema.pick({ endpoint: true })) } },
    responses: { 200: { description: 'Removed', ...json(OkSchema) } },
  }),
  async (c) => {
    const { endpoint } = c.req.valid('json');
    await c.env.CACHE.delete(await subscriptionKey(endpoint));
    return c.json({ ok: true as const }, 200);
  },
);

const ErrorSchema = z.object({ error: z.string() });
const KeySchema = z.object({ publicKey: z.string() });
const SendSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().max(1000),
  url: z.string().max(2048),
});
const SendResultSchema = z.object({
  sent: z.number().int(),
  removed: z.number().int(),
  failed: z.number().int(),
});
type StoredSubscription = z.infer<typeof SubscriptionSchema>;

push.openapi(
  createRoute({
    method: 'get',
    path: '/key',
    tags,
    summary: 'The VAPID public key the browser needs to subscribe',
    responses: {
      200: { description: 'Public key', ...json(KeySchema) },
      503: { description: 'VAPID keys are not configured', ...json(ErrorSchema) },
    },
  }),
  (c) => {
    const publicKey = c.env.VAPID_PUBLIC_KEY;
    if (!publicKey) return c.json({ error: 'Push is not configured' }, 503);
    return c.json({ publicKey }, 200);
  },
);

/** Compares two strings without stopping at the first different byte. */
export function constantTimeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Lists every stored subscription key, following KV pagination. */
async function listSubscriptionKeys(kv: KVNamespace): Promise<string[]> {
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix: 'push:sub:', cursor });
    names.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return names;
}

push.openapi(
  createRoute({
    method: 'post',
    path: '/send',
    tags,
    summary: 'Send a notification to every stored subscription (admin token)',
    request: { body: { required: true, ...json(SendSchema) } },
    responses: {
      200: { description: 'Counts of sent, removed and failed pushes', ...json(SendResultSchema) },
      401: { description: 'Missing or wrong admin token', ...json(ErrorSchema) },
      503: { description: 'Push is not configured', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const { PUSH_ADMIN_TOKEN, VAPID_PRIVATE_KEY, VAPID_PUBLIC_KEY, VAPID_SUBJECT } = c.env;
    if (!PUSH_ADMIN_TOKEN || !VAPID_PRIVATE_KEY || !VAPID_PUBLIC_KEY || !VAPID_SUBJECT) {
      return c.json({ error: 'Push is not configured' }, 503);
    }
    const header = c.req.header('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token || !constantTimeEqual(token, PUSH_ADMIN_TOKEN)) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const message = new TextEncoder().encode(JSON.stringify(c.req.valid('json')));
    const config = {
      publicKey: VAPID_PUBLIC_KEY,
      privateKey: VAPID_PRIVATE_KEY,
      subject: VAPID_SUBJECT,
    };
    const counts = { sent: 0, removed: 0, failed: 0 };

    for (const key of await listSubscriptionKeys(c.env.CACHE)) {
      const sub = (await c.env.CACHE.get(key, 'json')) as StoredSubscription | null;
      if (!sub) continue;
      const body = await encryptPayload(message, sub.keys);
      const res = await fetch(sub.endpoint, {
        method: 'POST',
        headers: {
          authorization: await vapidAuthorization(sub.endpoint, config),
          'content-encoding': 'aes128gcm',
          'content-type': 'application/octet-stream',
          ttl: '86400',
        },
        body,
      });
      if (res.status === 404 || res.status === 410) {
        await c.env.CACHE.delete(key);
        counts.removed++;
      } else if (res.ok) {
        counts.sent++;
      } else {
        counts.failed++;
      }
    }
    return c.json(counts, 200);
  },
);
