/**
 * sessions.ts: server-side login sessions, stored in D1 with device and revocation
 * A session is a row in the database, and the browser holds only a signed list of session ids in the cookie.
 * This means a copied cookie dies the moment its row is revoked, because the server checks the row on every request.
 * resolveSession turns the cookie into the signed-in account, and createSession starts one after a successful sign-in.
 * Each row records the device label, when it was last seen and whether it was revoked, so the account page can list and end sessions.
 * MAX_ACCOUNTS limits how many accounts one browser can switch between, and SESSION_DAYS sets how long a session lasts.
 * revokeSessions and revokeAllForUser end sessions on sign-out or when an account is compromised.
 */

import { randomToken, signToken, verifyToken } from './crypto';
import type { SystemEnv } from './env';
import { type GoogleIdentity, isConfigured, isEmailAllowed } from './google';

export const SESSION_COOKIE = 'blue_design_session';
export const STATE_COOKIE = 'blue_design_oauth';
export const SESSION_DAYS = 30;
export const MAX_ACCOUNTS = 5;
const TOUCH_EVERY_MS = 5 * 60 * 1000;
const DAY = 86_400_000;

export interface SessionAccount {
  sid: string;
  sub: string;
  email: string;
  name: string | null;
  displayName: string | null;
  picture: string | null;
  active: boolean;
}
export interface Resolved {
  accounts: SessionAccount[];
  active: SessionAccount | null;
}

interface Row {
  id: string;
  user_sub: string;
  email: string;
  name: string | null;
  picture: string | null;
  display_name: string | null;
  last_seen_at: number;
}

/** A short device label from the User-Agent. No IP address is stored. */
export function deviceLabel(ua: string | null | undefined): string {
  if (!ua) return 'Unknown device';
  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iOS/i.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/i.test(ua)
          ? 'macOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : null;
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : null;
  if (!os && !browser) return 'Unknown device';
  return [browser, os].filter(Boolean).join(' on ');
}

const claimsSids = (claims: Record<string, unknown> | null): string[] =>
  Array.isArray(claims?.sids)
    ? (claims.sids as unknown[])
        .filter((s): s is string => typeof s === 'string')
        .slice(0, MAX_ACCOUNTS)
    : [];

async function sealCookie(env: SystemEnv, sids: string[], active: string, nowMs: number) {
  return signToken(env.SESSION_SECRET as string, { sids, active }, SESSION_DAYS * 86400, nowMs);
}

export async function cookieClaims(env: SystemEnv, cookie: string | undefined, nowMs = Date.now()) {
  if (!cookie || !isConfigured(env)) return null;
  return verifyToken(env.SESSION_SECRET as string, cookie, nowMs);
}

/** Live accounts for a session cookie. The allowlist is re-checked on every request. */
export async function resolveSession(
  env: SystemEnv,
  cookie: string | undefined,
  nowMs = Date.now(),
): Promise<Resolved> {
  const empty: Resolved = { accounts: [], active: null };
  const claims = await cookieClaims(env, cookie, nowMs);
  const sids = claimsSids(claims);
  if (sids.length === 0) return empty;
  const marks = sids.map(() => '?').join(',');
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.user_sub, u.email, u.name, u.picture, u.display_name, s.last_seen_at
     FROM system_sessions s JOIN system_users u ON u.sub = s.user_sub
     WHERE s.id IN (${marks}) AND s.revoked_at IS NULL AND s.expires_at > ?`,
  )
    .bind(...sids, nowMs)
    .all<Row>();
  const live = sids
    .map((sid) => results.find((r) => r.id === sid))
    .filter((r): r is Row => !!r && isEmailAllowed(env, r.email));
  if (live.length === 0) return empty;
  const wanted = typeof claims?.active === 'string' ? claims.active : live[0]?.id;
  const activeId = live.some((r) => r.id === wanted) ? wanted : live[0]?.id;
  const accounts = live.map((r) => ({
    sid: r.id,
    sub: r.user_sub,
    email: r.email,
    name: r.name,
    displayName: r.display_name,
    picture: r.picture,
    active: r.id === activeId,
  }));
  const stale = live.filter((r) => nowMs - r.last_seen_at > TOUCH_EVERY_MS).map((r) => r.id);
  if (stale.length > 0) {
    await env.DB.prepare(
      `UPDATE system_sessions SET last_seen_at = ? WHERE id IN (${stale.map(() => '?').join(',')})`,
    )
      .bind(nowMs, ...stale)
      .run();
  }
  return { accounts, active: accounts.find((a) => a.active) ?? null };
}

/** Creates a session for a verified identity; returns the new cookie value. */
export async function createSession(
  env: SystemEnv,
  identity: GoogleIdentity,
  userAgent: string | null,
  existingCookie: string | undefined,
  nowMs = Date.now(),
): Promise<{ cookie: string; sid: string }> {
  const prior = await resolveSession(env, existingCookie, nowMs);
  const sid = randomToken(24);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO system_users (sub, email, name, picture, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?5)
       ON CONFLICT(sub) DO UPDATE SET email = ?2, name = ?3, picture = ?4, updated_at = ?5`,
    ).bind(identity.sub, identity.email, identity.name, identity.picture, nowMs),
    env.DB.prepare(
      `INSERT INTO system_sessions (id, user_sub, device, created_at, last_seen_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(sid, identity.sub, deviceLabel(userAgent), nowMs, nowMs, nowMs + SESSION_DAYS * DAY),
  ]);
  // Signing the same account in again replaces its earlier session on this browser.
  const replaced = prior.accounts.filter((a) => a.sub === identity.sub).map((a) => a.sid);
  if (replaced.length > 0) await revokeSessions(env, replaced, nowMs);
  const kept = prior.accounts.filter((a) => a.sub !== identity.sub).map((a) => a.sid);
  const sids = [...kept, sid].slice(-MAX_ACCOUNTS);
  return { cookie: await sealCookie(env, sids, sid, nowMs), sid };
}

export async function revokeSessions(
  env: SystemEnv,
  ids: string[],
  nowMs = Date.now(),
): Promise<number> {
  if (ids.length === 0) return 0;
  const r = await env.DB.prepare(
    `UPDATE system_sessions SET revoked_at = ? WHERE revoked_at IS NULL AND id IN (${ids.map(() => '?').join(',')})`,
  )
    .bind(nowMs, ...ids)
    .run();
  return r.meta.changes ?? 0;
}

export async function revokeAllForUser(
  env: SystemEnv,
  sub: string,
  nowMs = Date.now(),
): Promise<number> {
  const r = await env.DB.prepare(
    'UPDATE system_sessions SET revoked_at = ? WHERE user_sub = ? AND revoked_at IS NULL',
  )
    .bind(nowMs, sub)
    .run();
  return r.meta.changes ?? 0;
}

export async function listUserSessions(
  env: SystemEnv,
  sub: string,
  currentSid: string,
  nowMs = Date.now(),
) {
  const { results } = await env.DB.prepare(
    `SELECT id, device, created_at, last_seen_at, expires_at FROM system_sessions
     WHERE user_sub = ? AND revoked_at IS NULL AND expires_at > ? ORDER BY last_seen_at DESC`,
  )
    .bind(sub, nowMs)
    .all<{
      id: string;
      device: string;
      created_at: number;
      last_seen_at: number;
      expires_at: number;
    }>();
  return results.map((r) => ({
    id: r.id,
    device: r.device,
    createdAt: r.created_at,
    lastSeenAt: r.last_seen_at,
    expiresAt: r.expires_at,
    current: r.id === currentSid,
  }));
}

/** Re-seals the cookie for this browser after a switch or a removal. Null when none is left. */
export async function cookieFor(
  env: SystemEnv,
  accounts: SessionAccount[],
  activeSid: string,
  nowMs = Date.now(),
): Promise<string | null> {
  if (accounts.length === 0) return null;
  const active = accounts.some((a) => a.sid === activeSid)
    ? activeSid
    : (accounts[0] as SessionAccount).sid;
  return sealCookie(
    env,
    accounts.map((a) => a.sid),
    active,
    nowMs,
  );
}

export async function updateDisplayName(
  env: SystemEnv,
  sub: string,
  displayName: string | null,
  nowMs = Date.now(),
) {
  await env.DB.prepare('UPDATE system_users SET display_name = ?, updated_at = ? WHERE sub = ?')
    .bind(displayName, nowMs, sub)
    .run();
}
