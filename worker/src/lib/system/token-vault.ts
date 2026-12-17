/**
 * token-vault.ts: Google refresh tokens, kept encrypted in the session row and refreshed on demand
 * The refresh token is the long-lived key to the person's Google grant, so it is never stored in plain text.
 * sealSecret and openSecret use AES-GCM with a fresh random IV per value, keyed by SESSION_ENC_KEY (32 bytes, base64).
 * accessTokenFor returns a usable access token: the cached one while it is valid, otherwise a new one from the refresh token.
 * revokeGoogleGrants tells Google to revoke the refresh token on sign-out and on revoke-all; it is best effort and never blocks sign-out.
 * Every network call takes an injected Fetch, so tests run against a fake Google with no network.
 * Without SESSION_ENC_KEY nothing is stored and no token is ever read: the feature fails closed.
 */

import { b64urlDecode, b64urlEncode } from './crypto';
import type { SystemEnv } from './env';
import type { Fetch, GoogleGrant } from './google';

export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const GOOGLE_REVOKE_URL = 'https://oauth2.googleapis.com/revoke';
/** Refresh a little early so a token never expires mid-request. */
const REFRESH_MARGIN_MS = 60_000;
const enc = new TextEncoder();
const dec = new TextDecoder();

async function vaultKey(keyB64: string, usage: 'encrypt' | 'decrypt'): Promise<CryptoKey> {
  const raw = b64urlDecode(keyB64);
  if (raw.length !== 32) throw new Error('SESSION_ENC_KEY must be 32 bytes, base64 encoded');
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, [usage]);
}

/** IV (12 bytes) followed by the ciphertext, base64url. */
export async function sealSecret(keyB64: string, plaintext: string): Promise<string> {
  const key = await vaultKey(keyB64, 'encrypt');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext)),
  );
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv, 0);
  out.set(ct, iv.length);
  return b64urlEncode(out);
}

/** The plaintext, or null when the value is tampered with or the key is wrong. Never throws. */
export async function openSecret(keyB64: string, sealed: string): Promise<string | null> {
  try {
    const key = await vaultKey(keyB64, 'decrypt');
    const bytes = b64urlDecode(sealed);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes.slice(0, 12) },
      key,
      bytes.slice(12),
    );
    return dec.decode(plain);
  } catch {
    return null;
  }
}

/** Exchanges a refresh token for a fresh access token. Null when Google refuses it. */
export async function refreshAccessToken(
  env: Pick<SystemEnv, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET'>,
  refreshToken: string,
  f: Fetch,
  nowMs = Date.now(),
): Promise<{ accessToken: string; expiresAt: number; refreshToken: string | null } | null> {
  const res = await f(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID ?? '',
      client_secret: env.GOOGLE_CLIENT_SECRET ?? '',
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) return null;
  const body = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
  };
  if (!body.access_token) return null;
  return {
    accessToken: body.access_token,
    expiresAt: nowMs + (body.expires_in ?? 3600) * 1000,
    refreshToken: body.refresh_token ?? null,
  };
}

/** Asks Google to revoke a token. Returns false on any failure; never throws. */
export async function revokeGoogleToken(token: string, f: Fetch): Promise<boolean> {
  try {
    const res = await f(GOOGLE_REVOKE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Stores the grant from a successful sign-in on its session row. False when no key is set. */
export async function saveGrant(env: SystemEnv, sid: string, grant: GoogleGrant): Promise<boolean> {
  if (!env.SESSION_ENC_KEY || !grant.refreshToken) return false;
  const key = env.SESSION_ENC_KEY;
  const refresh = await sealSecret(key, grant.refreshToken);
  const access = grant.accessToken ? await sealSecret(key, grant.accessToken) : null;
  await env.DB.prepare(
    `UPDATE system_sessions SET refresh_token_enc = ?, access_token_enc = ?, access_expires_at = ?
     WHERE id = ?`,
  )
    .bind(refresh, access, access ? grant.expiresAt : null, sid)
    .run();
  return true;
}

/** A usable Google access token for a live session, refreshed when the cached one has expired. */
export async function accessTokenFor(
  env: SystemEnv,
  sid: string,
  f: Fetch = fetch,
  nowMs = Date.now(),
): Promise<string | null> {
  const key = env.SESSION_ENC_KEY;
  if (!key) return null;
  const row = await env.DB.prepare(
    `SELECT refresh_token_enc, access_token_enc, access_expires_at FROM system_sessions
     WHERE id = ? AND revoked_at IS NULL AND expires_at > ?`,
  )
    .bind(sid, nowMs)
    .first<{
      refresh_token_enc: string | null;
      access_token_enc: string | null;
      access_expires_at: number | null;
    }>();
  if (!row?.refresh_token_enc) return null;
  if (row.access_token_enc && (row.access_expires_at ?? 0) - REFRESH_MARGIN_MS > nowMs) {
    const cached = await openSecret(key, row.access_token_enc);
    if (cached) return cached;
  }
  const refreshToken = await openSecret(key, row.refresh_token_enc);
  if (!refreshToken) return null;
  const fresh = await refreshAccessToken(env, refreshToken, f, nowMs);
  if (!fresh) return null;
  if (fresh.refreshToken) {
    await env.DB.prepare('UPDATE system_sessions SET refresh_token_enc = ? WHERE id = ?')
      .bind(await sealSecret(key, fresh.refreshToken), sid)
      .run();
  }
  await env.DB.prepare(
    'UPDATE system_sessions SET access_token_enc = ?, access_expires_at = ? WHERE id = ?',
  )
    .bind(await sealSecret(key, fresh.accessToken), fresh.expiresAt, sid)
    .run();
  return fresh.accessToken;
}

async function revokeRows(
  env: SystemEnv,
  where: string,
  binds: unknown[],
  f: Fetch,
): Promise<number> {
  const { results } = await env.DB.prepare(
    `SELECT refresh_token_enc FROM system_sessions WHERE ${where} AND refresh_token_enc IS NOT NULL`,
  )
    .bind(...binds)
    .all<{ refresh_token_enc: string }>();
  let revoked = 0;
  if (env.SESSION_ENC_KEY) {
    for (const r of results) {
      const token = await openSecret(env.SESSION_ENC_KEY, r.refresh_token_enc);
      if (token && (await revokeGoogleToken(token, f))) revoked += 1;
    }
  }
  // Cleared even when Google could not be reached: the session is revoked locally either way.
  await env.DB.prepare(
    `UPDATE system_sessions SET refresh_token_enc = NULL, access_token_enc = NULL, access_expires_at = NULL
     WHERE ${where}`,
  )
    .bind(...binds)
    .run();
  return revoked;
}

/** Revokes the Google refresh tokens of the given sessions. Returns how many Google accepted. */
export async function revokeGoogleGrants(
  env: SystemEnv,
  sids: string[],
  f: Fetch = fetch,
): Promise<number> {
  if (sids.length === 0) return 0;
  const where = `id IN (${sids.map(() => '?').join(',')})`;
  return revokeRows(env, where, sids, f);
}

/** Revokes the Google refresh tokens of every session of one account (revoke-all). */
export async function revokeGoogleGrantsForUser(
  env: SystemEnv,
  sub: string,
  f: Fetch = fetch,
): Promise<number> {
  return revokeRows(env, 'user_sub = ?', [sub], f);
}
