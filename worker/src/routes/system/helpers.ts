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
