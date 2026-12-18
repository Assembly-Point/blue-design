/**
 * health.ts: the health endpoint that says the API and its database are alive
 * Monitoring tools and the e2e smoke test ping this route to confirm the Worker can reach D1.
 * It runs a small query through Drizzle against the D1 database and answers with an ok flag.
 * The route is documented through OpenAPI like every other route, so it appears in the docs UI.
 * Keep it cheap: it runs on every health check, so it must not do real work.
 */

import { HealthSchema } from '@blue-design/core/schemas';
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
    return c.json(
      { ok: dbOk && kvOk, service: 'blue-design', time: Date.now(), db: dbOk, kv: kvOk },
      200,
    );
  },
);
