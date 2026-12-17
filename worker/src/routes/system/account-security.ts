/**
 * account-security.ts: the sign-in history and the connected services of the signed-in account
 * GET /account/sign-ins lists the newest 50 sign-ins with a device label, and alert/alertId for a new-device sign-in.
 * GET /account/connections lists the grants this server holds for the account (the Google sign-in and its scopes).
 * DELETE /account/connections/:id disconnects one of them: for the Google sign-in it revokes the Google grant, then signs out every session.
 * Every route reads the session first, so an anonymous visitor gets a 401 and never another account's data.
 */

import { OpenAPIHono, z } from '@hono/zod-openapi';
import { GOOGLE_CONNECTION_ID, listConnections } from '../../lib/system/connections';
import {
  ConnectionListSchema,
  ErrorBody,
  OkSchema,
  SignInListSchema,
} from '../../lib/system/schemas';
import { cookieFor, revokeAllForUser } from '../../lib/system/sessions';
import { listSignIns } from '../../lib/system/sign-ins';
import { revokeGoogleGrantsForUser } from '../../lib/system/token-vault';
import {
  clearSessionCookie,
  json,
  route,
  type SysEnv,
  sessionOf,
  setSessionCookie,
} from './helpers';

export const accountSecurityRouter = new OpenAPIHono<SysEnv>();

accountSecurityRouter.openapi(
  route({
    method: 'get',
    path: '/account/sign-ins',
    tags: ['Account'],
    summary: 'The last 50 sign-ins of the active account, with new-device alert',
    responses: {
      200: { description: 'Sign-in history', ...json(SignInListSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    return c.json(await listSignIns(c.env, s.active.sub), 200);
  },
);

accountSecurityRouter.openapi(
  route({
    method: 'get',
    path: '/account/connections',
    tags: ['Account'],
    summary: 'Services the active account is connected to, with their scopes',
    responses: {
      200: { description: 'Connections', ...json(ConnectionListSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    return c.json({ connections: await listConnections(c.env, s.active.sub) }, 200);
  },
);

accountSecurityRouter.openapi(
  route({
    method: 'delete',
    path: '/account/connections/{id}',
    tags: ['Account'],
    summary: 'Disconnect a service: for Google, signs out every session of the active account',
    request: { params: z.object({ id: z.string().min(1).max(64) }) },
    responses: {
      200: { description: 'Disconnected', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
      404: { description: 'Not a connection of this account', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    const { id } = c.req.valid('param');
    const mine = await listConnections(c.env, s.active.sub);
    if (id !== GOOGLE_CONNECTION_ID || !mine.some((m) => m.id === id)) {
      return c.json({ error: 'Connection not found' }, 404);
    }
    await revokeGoogleGrantsForUser(c.env, s.active.sub);
    const revoked = await revokeAllForUser(c.env, s.active.sub);
    const rest = s.accounts.filter((a) => a.sub !== s.active?.sub);
    const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
    if (cookie) setSessionCookie(c, cookie);
    else clearSessionCookie(c);
    return c.json({ ok: true as const, revoked }, 200);
  },
);
