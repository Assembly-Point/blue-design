/**
 * sign-ins.ts: the sign-in history of an account and the new-device check
 * Every successful Google sign-in writes one row to sign_in_events, with the device cookie id and a hashed IP.
 * A sign-in is a new device when this account has signed in before and never from this device cookie.
 * The first sign-in ever is not flagged, so a fresh account does not alert on its own creation.
 * listSignIns returns the newest 50 rows with a device label, plus alert and alertId for the newest new-device sign-in.
 * The raw IP is never stored: hashIp mixes it with a server secret before SHA-256.
 */

import { randomToken } from './crypto';
import type { SystemEnv } from './env';
import { deviceLabel } from './sessions';

export const SIGN_IN_LIMIT = 50;
const UA_MAX = 300;

/** SHA-256 hex of the IP mixed with a server secret. The IP itself is never kept. */
export async function hashIp(ip: string | null, secret: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${secret}|${ip ?? 'unknown'}`),
  );
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export interface SignInInput {
  sub: string;
  deviceId: string;
  userAgent: string | null;
  ip: string | null;
  nowMs?: number;
}

/** Writes one sign-in row and reports whether it came from a device this account never used. */
export async function recordSignIn(
  env: SystemEnv,
  input: SignInInput,
): Promise<{ id: string; isNewDevice: boolean }> {
  const nowMs = input.nowMs ?? Date.now();
  const seen = await env.DB.prepare(
    `SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN device_id = ? THEN 1 ELSE 0 END), 0) AS same
     FROM sign_in_events WHERE user_id = ?`,
  )
    .bind(input.deviceId, input.sub)
    .first<{ total: number; same: number }>();
  const isNewDevice = (seen?.total ?? 0) > 0 && (seen?.same ?? 0) === 0;
  const id = randomToken(12);
  await env.DB.prepare(
    `INSERT INTO sign_in_events (id, user_id, at, ip_hash, user_agent, device_id, is_new_device)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      input.sub,
      nowMs,
      await hashIp(input.ip, env.SESSION_SECRET as string),
      input.userAgent ? input.userAgent.slice(0, UA_MAX) : null,
      input.deviceId,
      isNewDevice ? 1 : 0,
    )
    .run();
  return { id, isNewDevice };
}

export interface SignInEntry {
  id: string;
  at: number;
  device: string;
  isNewDevice: boolean;
}

export interface SignInList {
  signIns: SignInEntry[];
  /** True when the newest sign-in came from a new device: the page shows the banner. */
  alert: boolean;
  /** Id of that sign-in, so a dismissed banner stays dismissed for this sign-in only. */
  alertId: string | null;
}

export async function listSignIns(env: SystemEnv, sub: string): Promise<SignInList> {
  const { results } = await env.DB.prepare(
    `SELECT id, at, user_agent, is_new_device FROM sign_in_events
     WHERE user_id = ? ORDER BY at DESC, id DESC LIMIT ?`,
  )
    .bind(sub, SIGN_IN_LIMIT)
    .all<{ id: string; at: number; user_agent: string | null; is_new_device: number }>();
  const signIns = results.map((r) => ({
    id: r.id,
    at: r.at,
    device: deviceLabel(r.user_agent),
    isNewDevice: r.is_new_device === 1,
  }));
  const newest = signIns[0];
  const alert = newest?.isNewDevice === true;
  return { signIns, alert, alertId: alert && newest ? newest.id : null };
}
