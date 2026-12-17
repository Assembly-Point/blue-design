import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { getCookie } from 'hono/cookie';
import type { Env } from '../env';
import type { SystemEnv } from '../lib/system/env';
import { resolveSession, SESSION_COOKIE } from '../lib/system/sessions';
import { json } from './common';

/** Cloud save target: one signed-in user's documents, last write wins by updatedAt. */
const MAX_DATA = 2_000_000;
const IdParam = z.object({ id: z.string().min(1).max(64) });
const DocSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(200),
  data: z.string().max(MAX_DATA),
  updatedAt: z.number().int().nonnegative(),
});
const ErrorSchema = z.object({ error: z.string() });
const VersionsSchema = z.object({
  versions: z.array(
    z.object({
      updatedAt: z.number().int().nonnegative(),
      name: z.string(),
      size: z.number().int().nonnegative(),
    }),
  ),
});
const VERSIONS_KEPT = 30;
const tags = ['Docs'];

interface Row {
  id: string;
  name: string;
  data: string;
  updated_at: number;
}

export const docs = new OpenAPIHono<{ Bindings: Env }>();

/** The signed-in account's sub, or null: saved documents are private to their owner. */
async function ownerOf(c: Context<{ Bindings: Env }>): Promise<string | null> {
  const session = await resolveSession(c.env as unknown as SystemEnv, getCookie(c, SESSION_COOKIE));
  return session.active?.sub ?? null;
}

docs.openapi(
  createRoute({
    method: 'get',
    path: '/{id}',
    tags,
    summary: 'Load one of your saved documents',
    request: { params: IdParam },
    responses: {
      200: { description: 'The saved document', ...json(DocSchema) },
      401: { description: 'Not signed in', ...json(ErrorSchema) },
      404: { description: 'No such document', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const owner = await ownerOf(c);
    if (!owner) return c.json({ error: 'Not signed in' }, 401);
    const { id } = c.req.valid('param');
    const row = await c.env.DB.prepare(
      'select id, name, data, updated_at from docs where owner = ?1 and id = ?2',
    )
      .bind(owner, id)
      .first<Row>();
    if (!row) return c.json({ error: 'Not found' }, 404);
    return c.json({ id: row.id, name: row.name, data: row.data, updatedAt: row.updated_at }, 200);
  },
);

docs.openapi(
  createRoute({
    method: 'put',
    path: '/{id}',
    tags,
    summary: 'Save one of your documents (an older write never replaces a newer one)',
    request: { params: IdParam, body: { required: true, ...json(DocSchema) } },
    responses: {
      200: { description: 'The stored document', ...json(DocSchema) },
      400: { description: 'The body id does not match the path', ...json(ErrorSchema) },
      401: { description: 'Not signed in', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const owner = await ownerOf(c);
    if (!owner) return c.json({ error: 'Not signed in' }, 401);
    const { id } = c.req.valid('param');
    const body = c.req.valid('json');
    if (body.id !== id) return c.json({ error: 'Id mismatch' }, 400);
    await c.env.DB.prepare(
      `insert into docs (owner, id, name, data, updated_at) values (?1, ?2, ?3, ?4, ?5)
       on conflict(owner, id) do update set name = excluded.name, data = excluded.data,
         updated_at = excluded.updated_at
       where excluded.updated_at > docs.updated_at`,
    )
      .bind(owner, id, body.name, body.data, body.updatedAt)
      .run();
    const row = await c.env.DB.prepare(
      'select id, name, data, updated_at from docs where owner = ?1 and id = ?2',
    )
      .bind(owner, id)
      .first<Row>();
    if (row && row.updated_at === body.updatedAt) {
      // Keep the newest VERSIONS_KEPT versions of this document, one per save time.
      await c.env.DB.batch([
        c.env.DB.prepare(
          `insert or ignore into doc_versions (owner, id, updated_at, name, data) values (?1, ?2, ?3, ?4, ?5)`,
        ).bind(owner, id, row.updated_at, row.name, row.data),
        c.env.DB.prepare(
          `delete from doc_versions where owner = ?1 and id = ?2 and updated_at not in
             (select updated_at from doc_versions where owner = ?1 and id = ?2
              order by updated_at desc limit ?3)`,
        ).bind(owner, id, VERSIONS_KEPT),
      ]);
    }
    return c.json(
      row ? { id: row.id, name: row.name, data: row.data, updatedAt: row.updated_at } : body,
      200,
    );
  },
);

docs.openapi(
  createRoute({
    method: 'get',
    path: '/{id}/versions',
    tags,
    summary: 'List the last saved versions of one of your documents, newest first',
    request: { params: IdParam },
    responses: {
      200: {
        description: 'Versions (no data; load one through GET /docs/:id)',
        ...json(VersionsSchema),
      },
      401: { description: 'Not signed in', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const owner = await ownerOf(c);
    if (!owner) return c.json({ error: 'Not signed in' }, 401);
    const { id } = c.req.valid('param');
    const { results } = await c.env.DB.prepare(
      `select updated_at, name, length(data) as size from doc_versions
       where owner = ?1 and id = ?2 order by updated_at desc limit ?3`,
    )
      .bind(owner, id, VERSIONS_KEPT)
      .all<{ updated_at: number; name: string; size: number }>();
    return c.json(
      {
        versions: results.map((r) => ({ updatedAt: r.updated_at, name: r.name, size: r.size })),
      },
      200,
    );
  },
);
