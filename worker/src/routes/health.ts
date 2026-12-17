import { HealthSchema } from '@apds/core/schemas';
import { createRoute, OpenAPIHono } from '@hono/zod-openapi';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Env } from '../env';
import { json } from './common';

export const health = new OpenAPIHono<{ Bindings: Env }>();

health.openapi(
  createRoute({
    method: 'get',
    path: '/health',
    tags: ['Health'],
    summary: 'Health of the Worker, D1 and KV',
    responses: { 200: { description: 'Status', ...json(HealthSchema) } },
  }),
  async (c) => {
    const [dbOk, kvOk] = await Promise.all([
      drizzle(c.env.DB)
        .run(sql`select 1`)
        .then(() => true)
        .catch(() => false),
      c.env.CACHE.put('health', String(Date.now()), { expirationTtl: 60 })
        .then(() => true)
        .catch(() => false),
    ]);
    return c.json({ ok: dbOk && kvOk, service: 'apds', time: Date.now(), db: dbOk, kv: kvOk }, 200);
  },
);
