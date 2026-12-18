import { rollupAll, type ShareTask } from '@blue-design/core/share';
import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../env';
import { rateLimit } from '../lib/security';
import { json } from './common';

/**
 * Public progress views: anyone with the link reads one, only the holder of its edit key changes it.
 * No account needed: POST answers an id and a key once, the browser keeps the key, and only its SHA-256 is stored.
 * The view is cleaned on the way in (known fields, depth, count and length caps) so a reader never gets
 * more than a list of titles, flags, progress and estimates.
 */

const MAX_BODY = 200_000;
const MAX_DEPTH = 6;
const MAX_NODES = 1500;
const tags = ['Shares'];

const IdParam = z.object({ id: z.string().regex(/^[A-Za-z0-9]{6,32}$/) });
const KeyHeader = z.object({ 'x-share-key': z.string().min(16).max(128) });
const ViewIn = z.object({
  title: z.string().min(1).max(200),
  note: z.string().max(1000).optional(),
  items: z.array(z.unknown()).max(MAX_NODES),
});
const Body = z.object({ view: ViewIn });
const ErrorSchema = z.object({ error: z.string() });
const Created = z.object({ id: z.string(), key: z.string() });
const Stored = z.object({
  id: z.string(),
  view: z.object({
    title: z.string(),
    note: z.string().optional(),
    updatedAt: z.number(),
    items: z.array(z.unknown()),
  }),
});

type CleanTask = ShareTask;

/** Keeps only the known fields of a task tree, within the caps. */
export function cleanItems(items: unknown[], depth = 0, budget = { left: MAX_NODES }): CleanTask[] {
  if (depth >= MAX_DEPTH) return [];
  const out: CleanTask[] = [];
  for (const raw of items) {
    if (budget.left <= 0) break;
    if (!raw || typeof raw !== 'object') continue;
    const o = raw as Record<string, unknown>;
    if (typeof o.title !== 'string' || !o.title.trim()) continue;
    budget.left -= 1;
    const t: CleanTask = {
      id: typeof o.id === 'string' ? o.id.slice(0, 64) : String(out.length),
      title: o.title.slice(0, 300),
    };
    if (o.done === true) t.done = true;
    if (typeof o.progress === 'number' && Number.isFinite(o.progress))
      t.progress = Math.min(1, Math.max(0, o.progress));
    if (typeof o.estimate === 'number' && Number.isFinite(o.estimate) && o.estimate > 0)
      t.estimate = Math.min(o.estimate, 525_600);
    if (Array.isArray(o.children) && o.children.length > 0) {
      const kids = cleanItems(o.children, depth + 1, budget);
      if (kids.length > 0) t.children = kids;
    }
    out.push(t);
  }
  return out;
}

const ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function randomId(len: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

function serialise(view: z.infer<typeof ViewIn>, now: number): string {
  return JSON.stringify({
    title: view.title,
    ...(view.note ? { note: view.note } : {}),
    updatedAt: now,
    items: cleanItems(view.items),
  });
}

// Same statement as migrations/0130_shares.sql. Deploy does not apply D1 migrations, so the table is made on first use.
const CREATE = `create table if not exists shares (id text primary key not null, key_hash text not null,
  data text not null, created_at integer not null, updated_at integer not null)`;
let ready: Promise<unknown> | null = null;

export const shares = new OpenAPIHono<{ Bindings: Env }>();
shares.use('*', async (c, next) => {
  ready ??= c.env.DB.prepare(CREATE)
    .run()
    .catch((e) => {
      ready = null;
      throw e;
    });
  await ready;
  return next();
});
shares.use('*', rateLimit('shares', 60, 60, ['POST', 'PUT', 'DELETE']));
shares.use('*', async (c, next) => {
  const len = Number(c.req.header('content-length') ?? 0);
  if (len > MAX_BODY) return c.json({ error: 'Too large' }, 413);
  return next();
});

shares.openapi(
  createRoute({
    method: 'post',
    path: '/',
    tags,
    summary: 'Publish a new public progress view (answers its id and edit key once)',
    request: { body: { required: true, ...json(Body) } },
    responses: { 201: { description: 'Created', ...json(Created) } },
  }),
  async (c) => {
    const { view } = c.req.valid('json');
    const id = randomId(10);
    const key = randomId(32);
    const now = Date.now();
    await c.env.DB.prepare(
      'insert into shares (id, key_hash, data, created_at, updated_at) values (?1, ?2, ?3, ?4, ?4)',
    )
      .bind(id, await sha256(key), serialise(view, now), now)
      .run();
    return c.json({ id, key }, 201);
  },
);

shares.openapi(
  createRoute({
    method: 'get',
    path: '/{id}',
    tags,
    summary: 'Read a public progress view',
    request: { params: IdParam },
    responses: {
      200: { description: 'The view', ...json(Stored) },
      404: { description: 'No such view', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const row = await c.env.DB.prepare('select data from shares where id = ?1')
      .bind(id)
      .first<{ data: string }>();
    if (!row) return c.json({ error: 'Not found' }, 404);
    c.header('Cache-Control', 'public, max-age=15');
    return c.json({ id, view: JSON.parse(row.data) }, 200);
  },
);

async function owns(env: Env, id: string, key: string): Promise<'ok' | 'missing' | 'denied'> {
  const row = await env.DB.prepare('select key_hash from shares where id = ?1')
    .bind(id)
    .first<{ key_hash: string }>();
  if (!row) return 'missing';
  return row.key_hash === (await sha256(key)) ? 'ok' : 'denied';
}

shares.openapi(
  createRoute({
    method: 'put',
    path: '/{id}',
    tags,
    summary: 'Replace a public progress view (needs its edit key)',
    request: { params: IdParam, headers: KeyHeader, body: { required: true, ...json(Body) } },
    responses: {
      200: { description: 'Saved', ...json(z.object({ id: z.string(), updatedAt: z.number() })) },
      403: { description: 'Wrong key', ...json(ErrorSchema) },
      404: { description: 'No such view', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const { 'x-share-key': key } = c.req.valid('header');
    const who = await owns(c.env, id, key);
    if (who === 'missing') return c.json({ error: 'Not found' }, 404);
    if (who === 'denied') return c.json({ error: 'Wrong key' }, 403);
    const now = Date.now();
    await c.env.DB.prepare('update shares set data = ?2, updated_at = ?3 where id = ?1')
      .bind(id, serialise(c.req.valid('json').view, now), now)
      .run();
    return c.json({ id, updatedAt: now }, 200);
  },
);

shares.openapi(
  createRoute({
    method: 'delete',
    path: '/{id}',
    tags,
    summary: 'Take a public progress view down (needs its edit key)',
    request: { params: IdParam, headers: KeyHeader },
    responses: {
      204: { description: 'Deleted' },
      403: { description: 'Wrong key', ...json(ErrorSchema) },
      404: { description: 'No such view', ...json(ErrorSchema) },
    },
  }),
  async (c) => {
    const { id } = c.req.valid('param');
    const { 'x-share-key': key } = c.req.valid('header');
    const who = await owns(c.env, id, key);
    if (who === 'missing') return c.json({ error: 'Not found' }, 404);
    if (who === 'denied') return c.json({ error: 'Wrong key' }, 403);
    await c.env.DB.prepare('delete from shares where id = ?1').bind(id).run();
    return c.body(null, 204);
  },
);

/** Title and a one-line summary of a view, for the link preview of /design/share?v=. */
export async function shareSummary(
  env: Env,
  id: string,
): Promise<{ title: string; percent: number } | null> {
  if (!/^[A-Za-z0-9]{6,32}$/.test(id)) return null;
  const row = await env.DB.prepare('select data from shares where id = ?1')
    .bind(id)
    .first<{ data: string }>();
  if (!row) return null;
  const view = JSON.parse(row.data) as { title: string; items: CleanTask[] };
  return { title: view.title, percent: Math.round(rollupAll(view.items).progress * 100) };
}
