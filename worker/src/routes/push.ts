/**
 * push.ts: stores and removes Web Push subscriptions from browsers
 * When a person allows notifications, the browser gives the site a subscription, and this file saves it on the server.
 * SubscriptionSchema validates the endpoint and keys exactly as the browser's PushManager returns them.
 * subscriptionKey hashes the endpoint, so the stored key is short and stable and the raw endpoint is never used as an id.
 * The route stores the subscription and answers with a small OK body.
 * This file only keeps the list of subscriptions, it does not send any push message.
 */

import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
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
