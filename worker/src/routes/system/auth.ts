import { OpenAPIHono, z } from '@hono/zod-openapi';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import {
  finishGoogleSignIn,
  isAdmin,
  isConfigured,
  NotAllowedError,
  SignInError,
  startGoogleSignIn,
} from '../../lib/system/google';
import {
  ErrorBody,
  MeSchema,
  OkSchema,
  ProfilePatchSchema,
  SessionListSchema,
  SwitchBodySchema,
} from '../../lib/system/schemas';
import {
  cookieFor,
  createSession,
  listUserSessions,
  revokeAllForUser,
  revokeSessions,
  SESSION_COOKIE,
  STATE_COOKIE,
  updateDisplayName,
} from '../../lib/system/sessions';
import {
  COOKIE_PATH,
  clearSessionCookie,
  json,
  route,
  type SysEnv,
  sameOrigin,
  secureCookie,
  sessionOf,
  setSessionCookie,
} from './helpers';

export const authRouter = new OpenAPIHono<SysEnv>();
authRouter.use('*', sameOrigin);

authRouter.openapi(
  route({
    method: 'get',
    path: '/auth/login',
    tags: ['Auth'],
    summary: 'Start Google sign-in (redirects to Google; PKCE, state cookie)',
    request: { query: z.object({ returnTo: z.string().optional() }) },
    responses: {
      302: { description: 'Redirect to Google' },
      503: { description: 'Sign-in is not configured', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    if (!isConfigured(c.env))
      return c.json({ error: 'Sign-in is not set up on the server yet' }, 503);
    const { location, state } = await startGoogleSignIn(
      c.env,
      new URL(c.req.url).origin,
      c.req.valid('query').returnTo ?? null,
    );
    setCookie(c, STATE_COOKIE, state, {
      httpOnly: true,
      secure: secureCookie(c),
      sameSite: 'Lax',
      path: `${COOKIE_PATH}/auth`,
      maxAge: 600,
    });
    return c.redirect(location, 302);
  },
);

authRouter.openapi(
  route({
    method: 'get',
    path: '/auth/callback',
    tags: ['Auth'],
    summary: 'Google redirect target: verifies state, PKCE and the identity token, then signs in',
    responses: {
      302: { description: 'Back to the app, with ?signin=denied or ?signin=failed on error' },
    },
  }),
  async (c) => {
    const url = new URL(c.req.url);
    const stateCookie = getCookie(c, STATE_COOKIE) ?? '';
    deleteCookie(c, STATE_COOKIE, { path: `${COOKIE_PATH}/auth` });
    try {
      const { identity, ret } = await finishGoogleSignIn(c.env, url, stateCookie);
      const { cookie } = await createSession(
        c.env,
        identity,
        c.req.header('user-agent') ?? null,
        getCookie(c, SESSION_COOKIE),
      );
      setSessionCookie(c, cookie);
      return c.redirect(ret, 302);
    } catch (e) {
      if (!(e instanceof NotAllowedError) && !(e instanceof SignInError)) console.error(e);
      return c.redirect(
        `/design/?signin=${e instanceof NotAllowedError ? 'denied' : 'failed'}`,
        302,
      );
    }
  },
);

authRouter.openapi(
  route({
    method: 'get',
    path: '/auth/me',
    tags: ['Auth'],
    summary: 'The signed-in accounts on this browser (never 401: signedIn is false instead)',
    responses: { 200: { description: 'Who is signed in', ...json(MeSchema) } },
  }),
  async (c) => {
    const s = await sessionOf(c);
    return c.json(
      {
        signedIn: s.active !== null,
        configured: isConfigured(c.env),
        account: s.active,
        accounts: s.accounts,
        isAdmin: s.active ? isAdmin(c.env, s.active.email) : false,
      },
      200,
    );
  },
);

authRouter.openapi(
  route({
    method: 'post',
    path: '/auth/switch',
    tags: ['Auth'],
    summary: 'Make another signed-in account on this browser the active one',
    request: { body: { required: true, ...json(SwitchBodySchema) } },
    responses: {
      200: { description: 'Switched', ...json(OkSchema) },
      401: { description: 'Not signed in', ...json(ErrorBody) },
      404: { description: 'No such account on this browser', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) return c.json({ error: 'Not signed in' }, 401);
    const { sid } = c.req.valid('json');
    if (!s.accounts.some((a) => a.sid === sid)) return c.json({ error: 'No such account' }, 404);
    const cookie = await cookieFor(c.env, s.accounts, sid);
    if (cookie) setSessionCookie(c, cookie);
    return c.json({ ok: true as const }, 200);
  },
);

authRouter.openapi(
  route({
    method: 'post',
    path: '/auth/logout',
    tags: ['Auth'],
    summary: 'Sign the active account out of this browser (revokes its session)',
    responses: { 200: { description: 'Signed out', ...json(OkSchema) } },
  }),
  async (c) => {
    const s = await sessionOf(c);
    if (!s.active) {
      clearSessionCookie(c);
      return c.json({ ok: true as const, revoked: 0 }, 200);
    }
    const revoked = await revokeSessions(c.env, [s.active.sid]);
    const rest = s.accounts.filter((a) => a.sid !== s.active?.sid);
    const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
    if (cookie) setSessionCookie(c, cookie);
    else clearSessionCookie(c);
    return c.json({ ok: true as const, revoked }, 200);
  },
);

authRouter.openapi(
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

authRouter.openapi(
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

authRouter.openapi(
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

authRouter.openapi(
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
    const revoked = await revokeAllForUser(c.env, s.active.sub);
    const rest = s.accounts.filter((a) => a.sub !== s.active?.sub);
    const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
    if (cookie) setSessionCookie(c, cookie);
    else clearSessionCookie(c);
    return c.json({ ok: true as const, revoked }, 200);
  },
);
