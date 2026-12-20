/**
 * me-data.ts: deletes the signed-in person's saved cloud documents, and nothing else.
 *
 * Context: the delete dialog can wipe the data an app keeps in the cloud. Only the owner's rows in
 * `docs` and `doc_versions` are removed; other people's documents and the account itself (system_users) stay, so
 * "delete my cloud data" never erases an account by accident (use /account/delete for that).
 * What it implements: DELETE /me/data calls deleteOwnDocs (lib/system/account-erase.ts) for the active session and
 * answers with { docs: n }.
 * Gotcha: a signed-out request gets 401 and nothing is touched.
 */

import { ErrorBody } from '@blue-design/system-schemas';
import { OpenAPIHono, z } from '@hono/zod-openapi';
import { deleteOwnDocs } from '../../lib/system/account-erase';
import { json, route, type SysEnv, sessionOf } from './helpers';

export const DeletedDataSchema = z
  .object({ docs: z.number().int().nonnegative() })
  .openapi('DeletedData');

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
    const docs = await deleteOwnDocs(c.env.DB, s.active.sub);
    return c.json({ docs }, 200);
  },
);
