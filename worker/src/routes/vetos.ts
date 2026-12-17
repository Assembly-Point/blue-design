/**
 * vetos.ts: the API that stores each design veto decision made in the gallery
 * A veto is a yes or no decision a designer makes on a design variant, and this route keeps those decisions on the server.
 * The GET route returns every saved decision, so the gallery can restore where the reviewer stopped.
 * The POST route validates the body against the vetos schemas from packages/variants, so only known decisions are stored.
 * The session cookie and the isAdmin check from the system library guard the writes.
 * The shared schemas live outside the worker, so the app and the API agree on one definition.
 */

import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { getCookie } from 'hono/cookie';
import {
  type Decision,
  PostVetosSchema,
  VetosResponseSchema,
} from '../../../packages/variants/src/schemas';
import type { Env } from '../env';
import type { SystemEnv } from '../lib/system/env';
import { isAdmin } from '../lib/system/google';
import { resolveSession, SESSION_COOKIE } from '../lib/system/sessions';

const json = <S extends z.ZodType>(schema: S) => ({ content: { 'application/json': { schema } } });

interface Row {
  id: string;
  kind: 'variant' | 'cross';
  verdict: Decision['verdict'];
  comment: string;
  updated_at: number;
}

/** Owner decisions from the vetos gallery. Last write wins per id, judged by updatedAt. */
export const vetos = new OpenAPIHono<{ Bindings: Env }>();

vetos.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Vetos'],
    summary: 'All saved variant and cross-app decisions',
    responses: { 200: { description: 'Decisions', ...json(VetosResponseSchema) } },
  }),
  async (c) => {
    const { results } = await c.env.DB.prepare(
      'select id, kind, verdict, comment, updated_at from vetos order by updated_at',
    ).all<Row>();
    const decisions = results.map((r) => ({
      id: r.id,
      kind: r.kind,
      verdict: r.verdict,
      comment: r.comment,
      updatedAt: r.updated_at,
    }));
    return c.json({ decisions }, 200);
  },
);

vetos.openapi(
  createRoute({
    method: 'post',
    path: '/',
    tags: ['Vetos'],
    summary: 'Save decisions (an older write never replaces a newer one)',
    request: { body: { required: true, ...json(PostVetosSchema) } },
    responses: {
      200: { description: 'How many were stored', ...json(z.object({ saved: z.number() })) },
      401: { description: 'Not signed in', ...json(z.object({ error: z.string() })) },
      403: { description: 'Not an admin', ...json(z.object({ error: z.string() })) },
    },
  }),
  async (c) => {
    // Only a signed-in admin may write: the owner's verdicts must not be editable by visitors.
    const session = await resolveSession(
      c.env as unknown as SystemEnv,
      getCookie(c, SESSION_COOKIE),
    );
    if (!session.active) return c.json({ error: 'Not signed in' }, 401);
    if (!isAdmin(c.env as unknown as SystemEnv, session.active.email))
      return c.json({ error: 'Admins only' }, 403);
    const { decisions } = c.req.valid('json');
    const stmt = c.env.DB.prepare(
      `insert into vetos (id, kind, verdict, comment, updated_at) values (?1, ?2, ?3, ?4, ?5)
       on conflict(id) do update set kind = excluded.kind, verdict = excluded.verdict,
         comment = excluded.comment, updated_at = excluded.updated_at
       where excluded.updated_at > vetos.updated_at`,
    );
    await c.env.DB.batch(
      decisions.map((d) => stmt.bind(d.id, d.kind, d.verdict, d.comment, d.updatedAt)),
    );
    return c.json({ saved: decisions.length }, 200);
  },
);
