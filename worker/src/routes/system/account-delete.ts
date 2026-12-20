/**
 * account-delete.ts: the route that deletes the signed-in person's account.
 * It needs the exact word DELETE (or SUPPRIMER in French) in the body, so a stray request cannot erase an account.
 * The account row and every session row of that person are removed from D1, and the session cookie is cleared.
 * Gotcha: the sign-in history is not stored yet, so it has nothing to erase here.
 */

import { ErrorBody, OkSchema } from '@blue-design/system-schemas';
import { OpenAPIHono, z } from '@hono/zod-openapi';
import { deleteUserAccount } from '../../lib/system/account-erase';
import { clearSessionCookie, json, route, type SysEnv, sessionOf } from './helpers';

export const DeleteAccountSchema = z
  .object({ confirm: z.enum(['DELETE', 'SUPPRIMER']) })
  .openapi('DeleteAccount');

export const accountDeleteRouter = new OpenAPIHono<SysEnv>();

accountDeleteRouter.openapi(
  route({
    method: 'post',
    path: '/account/delete',
    tags: ['Account'],
    summary:
      'Delete the active account: its profile, sessions, saved documents and votes are erased',
    request: { body: { required: true, ...json(DeleteAccountSchema) } },
    responses: {
      200: { description: 'Deleted', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    await deleteUserAccount(c.env, s.active.sub);
    clearSessionCookie(c);
    return c.json({ ok: true as const }, 200);
  },
);
