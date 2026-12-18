/**
 * items.ts: the example CRUD routes for the items table
 * This is the starter API that every new app copies: list, create, read, update and delete items.
 * Each route validates its input with Zod schemas from @blue-design/core, so bad requests are rejected before touching the database.
 * Every change bumps the rev column, so clients can detect stale data and reconcile after an offline edit.
 * The routes use Drizzle on the D1 binding, and the id parameter is limited to 64 characters.
 * They are a reference, so keep the style here when adding the next resource.
 */

import {
  CreateItemSchema,
  ErrorSchema,
  ItemSchema,
  UpdateItemSchema,
} from '@blue-design/core/schemas';
import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { items as table } from '../db/schema';
import type { Env } from '../env';
import { json } from './common';

export const items = new OpenAPIHono<{ Bindings: Env }>();
const db = (env: Env) => drizzle(env.DB);
const IdParam = z.object({ id: z.string().min(1).max(64) });
const tags = ['Items'];

items.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags,
    summary: 'List items',
    responses: { 200: { description: 'All items', ...json(z.array(ItemSchema)) } },
  }),
  async (c) => c.json(await db(c.env).select().from(table).orderBy(table.updatedAt), 200),
);

items.openapi(
  createRoute({
    method: 'post',
    path: '/',
    tags,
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
      .insert(table)
      .values({ id, title: body.title, done: body.done, rev: 1, updatedAt: Date.now() })
      .onConflictDoNothing()
      .returning();
    if (created) return c.json(created, 201);
    const [existing] = await db(c.env).select().from(table).where(eq(table.id, id));
    // The id was just checked to exist, so existing is set unless it was deleted in between.
    return existing
      ? c.json(existing, 200)
      : c.json(ItemSchema.parse({ ...body, id, rev: 0, updatedAt: 0 }), 200);
  },
);

items.openapi(
  createRoute({
    method: 'get',
    path: '/{id}',
    tags,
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
      .from(table)
      .where(eq(table.id, c.req.valid('param').id));
    return row ? c.json(row, 200) : c.json({ error: 'Not found' }, 404);
  },
);

items.openapi(
  createRoute({
    method: 'patch',
    path: '/{id}',
    tags,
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
      .update(table)
      .set({ ...patch, rev: sql`${table.rev} + 1`, updatedAt: Date.now() })
      .where(eq(table.id, c.req.valid('param').id))
      .returning();
    return row ? c.json(row, 200) : c.json({ error: 'Not found' }, 404);
  },
);

items.openapi(
  createRoute({
    method: 'delete',
    path: '/{id}',
    tags,
    summary: 'Delete an item (204 even when it was already gone)',
    request: { params: IdParam },
    responses: { 204: { description: 'Deleted' } },
  }),
  async (c) => {
    await db(c.env)
      .delete(table)
      .where(eq(table.id, c.req.valid('param').id));
    return c.body(null, 204);
  },
);
