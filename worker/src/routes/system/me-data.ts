/**
 * me-data.ts: deletes the signed-in person's saved cloud documents, and nothing else.
 *
 * Context: the delete dialog can wipe the data an app keeps in the cloud. Only the owner's rows in
 * `docs` are removed; other people's documents and the account itself (system_users) stay, so
 * "delete my cloud data" never erases an account by accident (use /account/delete for that).
 * What it implements: deleteOwnDocs(db, sub) runs one owner-scoped DELETE and returns the row count;
 * DELETE /me/data calls it for the active session and answers with { docs: n }.
 * Gotcha: a signed-out request gets 401 and nothing is touched.
 */

import { ErrorBody } from '@blue-design/system-client/schemas';
import { OpenAPIHono, z } from '@hono/zod-openapi';
import { json, route, type SysEnv, sessionOf } from './helpers';

export const DeletedDataSchema = z
  .object({ docs: z.number().int().nonnegative() })
  .openapi('DeletedData');

interface Db {
  prepare(sql: string): {
    bind(...args: unknown[]): { run(): Promise<{ meta?: { changes?: number } }> };
  };
}

/** Removes every document owned by `sub`. Other owners' rows are never matched. */
export async function deleteOwnDocs(db: Db, sub: string): Promise<number> {
  const res = await db.prepare('DELETE FROM docs WHERE owner = ?1').bind(sub).run();
  return res.meta?.changes ?? 0;
}

export const meDataRouter = new OpenAPIHono<SysEnv>();

meDataRouter.openapi(
  route({
    method: 'delete',
    path: '/me/data',
    tags: ['Account'],
    summary: 'Delete the signed-in person’s saved cloud documents (the account stays)',
    responses: {
      200: { description: 'Deleted', ...json(DeletedDataSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    const docs = await deleteOwnDocs(c.env.DB as unknown as Db, s.active.sub);
    return c.json({ docs }, 200);
  },
);
