import {
  CreateItemSchema,
  ErrorSchema,
  HealthSchema,
  ItemSchema,
  UpdateItemSchema,
} from '@apds/core/schemas';
import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { items } from './db/schema';
import type { Env } from './env';
import { tracing } from './otel';
import { systemRoutes } from './routes/system';
import { vetos } from './routes/vetos';

const app = new OpenAPIHono<{ Bindings: Env }>().basePath('/design/api');
app.use('*', tracing());
app.route('/', systemRoutes);
app.route('/vetos', vetos);

const db = (env: Env) => drizzle(env.DB);
const json = <S extends z.ZodType>(schema: S) => ({ content: { 'application/json': { schema } } });
const IdParam = z.object({ id: z.string().min(1).max(64) });

app.openapi(
  createRoute({
    method: 'get',
    path: '/health',
    summary: 'Health of the Worker, D1 and KV',
    responses: { 200: { description: 'Status', ...json(HealthSchema) } },
  }),
  async (c) => {
    const [dbOk, kvOk] = await Promise.all([
      db(c.env)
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

app.openapi(
  createRoute({
    method: 'get',
    path: '/items',
    summary: 'List items',
    responses: { 200: { description: 'All items', ...json(z.array(ItemSchema)) } },
  }),
  async (c) => c.json(await db(c.env).select().from(items).orderBy(items.updatedAt), 200),
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/items',
    summary: 'Create an item (idempotent when the client supplies the id)',
    request: { body: { required: true, ...json(CreateItemSchema) } },
    responses: {
      201: { description: 'Created', ...json(ItemSchema) },
      200: { description: 'Already existed', ...json(ItemSchema) },
    },
  }),
  async (c) => {
    const body = c.req.valid('json');
    const id = body.id ?? crypto.randomUUID();
    const [created] = await db(c.env)
      .insert(items)
      .values({ id, title: body.title, done: body.done, rev: 1, updatedAt: Date.now() })
      .onConflictDoNothing()
      .returning();
    if (created) return c.json(created, 201);
    const [existing] = await db(c.env).select().from(items).where(eq(items.id, id));
    // The id was just checked to exist, so existing is set unless it was deleted in between.
    return existing
      ? c.json(existing, 200)
      : c.json(ItemSchema.parse({ ...body, id, rev: 0, updatedAt: 0 }), 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/items/{id}',
    summary: 'Get one item',
    request: { params: IdParam },
    responses: {
      200: { description: 'The item', ...json(ItemSchema) },
      404: { description: 'Not found', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const [row] = await db(c.env)
      .select()
      .from(items)
      .where(eq(items.id, c.req.valid('param').id));
    return row ? c.json(row, 200) : c.json({ error: 'Not found' }, 404);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/items/{id}',
    summary: 'Update an item',
    request: { params: IdParam, body: { required: true, ...json(UpdateItemSchema) } },
    responses: {
      200: { description: 'The updated item', ...json(ItemSchema) },
      404: { description: 'Not found', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const patch = c.req.valid('json');
    const [row] = await db(c.env)
      .update(items)
      .set({ ...patch, rev: sql`${items.rev} + 1`, updatedAt: Date.now() })
      .where(eq(items.id, c.req.valid('param').id))
      .returning();
    return row ? c.json(row, 200) : c.json({ error: 'Not found' }, 404);
  },
);

app.openapi(
  createRoute({
    method: 'delete',
    path: '/items/{id}',
    summary: 'Delete an item (204 even when it was already gone)',
    request: { params: IdParam },
    responses: { 204: { description: 'Deleted' } },
  }),
  async (c) => {
    await db(c.env)
      .delete(items)
      .where(eq(items.id, c.req.valid('param').id));
    return c.body(null, 204);
  },
);

app.doc('/openapi.json', {
  openapi: '3.1.0',
  info: {
    title: 'APDS API',
    version: '0.2.0',
    description: 'Assembly Point Design System demo API',
  },
  servers: [{ url: '/' }],
});
app.get('/docs', Scalar({ url: '/design/api/openapi.json', pageTitle: 'APDS API' }));

app.notFound((c) => c.json({ error: 'Not found' }, 404));
app.onError((e, c) => {
  console.error(e);
  return c.json({ error: 'Internal error' }, 500);
});

// Everything outside /design/api goes straight to the static assets (run_worker_first is scoped),
// but keep a fallback so `wrangler dev` without that rule still serves the site.
export default {
  fetch(req: Request, env: Env, ctx: ExecutionContext) {
    const { pathname } = new URL(req.url);
    if (pathname.startsWith('/design/api')) return app.fetch(req, env, ctx);
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
