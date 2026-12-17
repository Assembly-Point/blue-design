/**
 * auth.ts: the Google sign-in and sign-out routes
 * This router starts sign-in by sending the person to Google, and handles the callback that Google returns to.
 * It sets the state cookie before leaving and checks it on return, so a forged callback is refused.
 * On success it creates a session, sets the session cookie and sends the person back to a safe path on this site.
 * The rate limit from lib/security.ts protects these routes from being hammered.
 * When sign-in is not configured, each route answers "not configured" instead of failing with a server error.
 */

import { OpenAPIHono, z } from '@hono/zod-openapi';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { rateLimit } from '../../lib/security';
import {
  finishGoogleSignIn,
  isAdmin,
  isConfigured,
  isPopupState,
  NotAllowedError,
  SignInError,
  startGoogleSignIn,
} from '../../lib/system/google';
import { popupResultPage, type SignInStatus } from '../../lib/system/popup';
import { ErrorBody, MeSchema, OkSchema, SwitchBodySchema } from '../../lib/system/schemas';
import {
  cookieFor,
  createSession,
  revokeSessions,
  SESSION_COOKIE,
  STATE_COOKIE,
} from '../../lib/system/sessions';
import { revokeGoogleGrants, saveGrant } from '../../lib/system/token-vault';
import { recordSignInFor } from './device';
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
/** Login, callback, switch and logout are the brute-force and abuse surface. */
authRouter.use('/auth/*', rateLimit('auth', 30, 60));

authRouter.openapi(
  route({
    method: 'get',
    path: '/auth/login',
    tags: ['Auth'],
    summary: 'Start Google sign-in (redirects to Google; PKCE, state cookie)',
    request: {
      query: z.object({
        returnTo: z.string().optional(),
        /** "1" runs the sign-in in a popup that reports back to the opener. */
        popup: z.string().optional(),
        /** "1" shows the account chooser and asks consent (Add account). */
        addAccount: z.string().optional(),
      }),
    },
    responses: {
      302: { description: 'Redirect to Google' },
      503: { description: 'Sign-in is not configured', ...json(ErrorBody) },
    },
  }),
  async (c) => {
    if (!isConfigured(c.env))
      return c.json({ error: 'Sign-in is not set up on the server yet' }, 503);
    const q = c.req.valid('query');
    const { location, state } = await startGoogleSignIn(
      c.env,
      new URL(c.req.url).origin,
      q.returnTo ?? null,
      { popup: q.popup === '1', addAccount: q.addAccount === '1' },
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
    const popup = await isPopupState(c.env, url.searchParams.get('state'));
    /** A popup cannot redirect its opener, so it answers with a page that posts the result back. */
    const finish = (status: SignInStatus, redirectTo: string) =>
      popup
        ? c.html(popupResultPage(url.origin, status), 200, { 'Cache-Control': 'no-store' })
        : c.redirect(redirectTo, 302);
    try {
      const { identity, ret, grant } = await finishGoogleSignIn(c.env, url, stateCookie);
      const { cookie, sid } = await createSession(
        c.env,
        identity,
        c.req.header('user-agent') ?? null,
        getCookie(c, SESSION_COOKIE),
      );
      setSessionCookie(c, cookie);
      await recordSignInFor(c, identity.sub);
      // Keeps the Google grant on the session row (encrypted). Skipped without SESSION_ENC_KEY.
      await saveGrant(c.env, sid, grant);
      return finish('ok', ret);
    } catch (e) {
      if (!(e instanceof NotAllowedError) && !(e instanceof SignInError)) console.error(e);
      const status: SignInStatus = e instanceof NotAllowedError ? 'denied' : 'failed';
      return finish(status, `/design/?signin=${status}`);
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
    await revokeGoogleGrants(c.env, [s.active.sid]);
    const revoked = await revokeSessions(c.env, [s.active.sid]);
    const rest = s.accounts.filter((a) => a.sid !== s.active?.sid);
    const cookie = await cookieFor(c.env, rest, rest[0]?.sid ?? '');
    if (cookie) setSessionCookie(c, cookie);
    else clearSessionCookie(c);
    return c.json({ ok: true as const, revoked }, 200);
  },
);
