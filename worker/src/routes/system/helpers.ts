/**
 * helpers.ts: shared helpers for the system routes, such as cookies and the current session
 * The system routes all need the same few things: read the session, set or clear the cookie and describe a JSON answer.
 * sessionOf resolves the signed-in account for the request, and setSessionCookie and clearSessionCookie manage the cookie.
 * secureCookie turns on the Secure flag whenever the request came over https, so local http work still functions.
 * COOKIE_PATH limits the cookie to the API base, so the browser sends it only where it is needed.
 * route is an alias for createRoute, and the same-origin check is re-exported under the name sameOrigin.
 * Keep one copy of these rules here, so cookies are set the same way on every route.
 */

import { createRoute, type z } from '@hono/zod-openapi';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { SystemEnv } from '../../lib/system/env';
import { type Resolved, resolveSession, SESSION_COOKIE } from '../../lib/system/sessions';

export type SysEnv = { Bindings: SystemEnv };
export type Ctx = Context<SysEnv>;
export const COOKIE_PATH = '/design/api';
export const json = <S extends z.ZodType>(schema: S) => ({
  content: { 'application/json': { schema } },
});
export const route = createRoute;

export const secureCookie = (c: Ctx) => new URL(c.req.url).protocol === 'https:';

export function setSessionCookie(c: Ctx, value: string) {
  setCookie(c, SESSION_COOKIE, value, {
    httpOnly: true,
    secure: secureCookie(c),
    sameSite: 'Lax',
    path: COOKIE_PATH,
    maxAge: 30 * 86400,
  });
}
export const clearSessionCookie = (c: Ctx) =>
  deleteCookie(c, SESSION_COOKIE, { path: COOKIE_PATH, secure: secureCookie(c) });

export const sessionOf = (c: Ctx): Promise<Resolved> =>
  resolveSession(c.env, getCookie(c, SESSION_COOKIE));

export { csrf as sameOrigin } from '../../lib/security';
