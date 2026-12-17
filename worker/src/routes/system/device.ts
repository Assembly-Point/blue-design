/**
 * device.ts: the long-lived apds_device cookie and the sign-in record written at each login
 * The device cookie is random, lasts about 400 days and is set only when absent, so one browser keeps one id.
 * recordSignInFor is called right after a successful sign-in; a failure to log is reported, never blocks the sign-in.
 * The cookie id is a label for the history, not a credential: it grants nothing on its own.
 */

import { getCookie, setCookie } from 'hono/cookie';
import { randomToken } from '../../lib/system/crypto';
import { recordSignIn } from '../../lib/system/sign-ins';
import { COOKIE_PATH, type Ctx, secureCookie } from './helpers';

export const DEVICE_COOKIE = 'apds_device';
const DEVICE_MAX_AGE = 400 * 86400;
const DEVICE_ID = /^[A-Za-z0-9_-]{16,64}$/;

/** Reads the device id, or creates one and sets the cookie when the browser has none yet. */
export function deviceIdOf(c: Ctx): string {
  const have = getCookie(c, DEVICE_COOKIE);
  if (have && DEVICE_ID.test(have)) return have;
  const id = randomToken(18);
  setCookie(c, DEVICE_COOKIE, id, {
    httpOnly: true,
    secure: secureCookie(c),
    sameSite: 'Lax',
    path: COOKIE_PATH,
    maxAge: DEVICE_MAX_AGE,
  });
  return id;
}

/** Logs one successful sign-in for the account. Logging errors go to the console, the sign-in still succeeds. */
export async function recordSignInFor(c: Ctx, sub: string): Promise<void> {
  try {
    await recordSignIn(c.env, {
      sub,
      deviceId: deviceIdOf(c),
      userAgent: c.req.header('user-agent') ?? null,
      ip: c.req.header('cf-connecting-ip') ?? null,
    });
  } catch (e) {
    console.error(e);
  }
}
