/**
 * account.ts: the routes for the signed-in person's profile, sessions and accounts
 * This router answers the account page: who am I, change my display name, list my sessions and end them.
 * Each route reads the session through the helpers, so an anonymous visitor gets a clear refusal instead of someone else's data.
 * Ending a session revokes its database row, so a copied cookie stops working once the row is gone.
 * The switch-account route changes which of the signed-in accounts this browser is using (SwitchBodySchema names the session).
 */

import { OpenAPIHono, z } from '@hono/zod-openapi';
import {
  ErrorBody,
  OkSchema,
  ProfilePatchSchema,
  SessionListSchema,
} from '../../lib/system/schemas';
import {
  cookieFor,
  listUserSessions,
  revokeAllForUser,
  revokeSessions,
  updateDisplayName,
} from '../../lib/system/sessions';
import { revokeGoogleGrants, revokeGoogleGrantsForUser } from '../../lib/system/token-vault';
import {
  clearSessionCookie,
  json,
  route,
  type SysEnv,
  sessionOf,
  setSessionCookie,
} from './helpers';

export const accountRouter = new OpenAPIHono<SysEnv>();

accountRouter.openapi(
  route({
    method: 'patch',
    path: '/account/profile',
    tags: ['Account'],
    summary: 'Set or clear the display name of the active account',
    request: { body: { required: true, ...json(ProfilePatchSchema) } },
    responses: {
      200: { description: 'Updated', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    await updateDisplayName(c.env, s.active.sub, c.req.valid('json').displayName);
    return c.json({ ok: true as const }, 200);
  },
);

accountRouter.openapi(
  route({
    method: 'get',
    path: '/account/sessions',
    tags: ['Account'],
    summary: 'Every live session of the active account: device, last seen, expiry',
    responses: {
      200: { description: 'Sessions', ...json(SessionListSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    return c.json({ sessions: await listUserSessions(c.env, s.active.sub, s.active.sid) }, 200);
  },
);

accountRouter.openapi(
  route({
    method: 'delete',
    path: '/account/sessions/{id}',
    tags: ['Account'],
    summary: 'Revoke one session of the active account (sign out that device)',
    request: { params: z.object({ id: z.string().min(1).max(64) }) },
    responses: {
      200: { description: 'Revoked', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
      404: { description: 'Not one of your sessions', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    const { id } = c.req.valid('param');
    const mine = await listUserSessions(c.env, s.active.sub, s.active.sid);
    if (!mine.some((m) => m.id === id)) return c.json({ error: 'Session not found' }, 404);
    await revokeGoogleGrants(c.env, [id]);
    const revoked = await revokeSessions(c.env, [id]);
    if (id === s.active.sid) {
      const rest = s.accounts.filter((a) => a.sid !== id);
      const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
      if (cookie) setSessionCookie(c, cookie);
      else clearSessionCookie(c);
    }
    return c.json({ ok: true as const, revoked }, 200);
  },
);

accountRouter.openapi(
  route({
    method: 'post',
    path: '/account/sessions/revoke-all',
    tags: ['Account'],
    summary: 'Sign out everywhere: revoke every session of the active account, this one included',
    responses: {
      200: { description: 'All revoked', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    await revokeGoogleGrantsForUser(c.env, s.active.sub);
    const revoked = await revokeAllForUser(c.env, s.active.sub);
    const rest = s.accounts.filter((a) => a.sub !== s.active?.sub);
    const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
    if (cookie) setSessionCookie(c, cookie);
    else clearSessionCookie(c);
    return c.json({ ok: true as const, revoked }, 200);
  },
);
