import { beforeEach, describe, expect, it } from 'vitest';
import type { SystemEnv } from './env';
import type { Fetch } from './google';
import { fakeEnv } from './testing';
import {
  accessTokenFor,
  GOOGLE_REVOKE_URL,
  GOOGLE_TOKEN_URL,
  openSecret,
  revokeGoogleGrants,
  revokeGoogleGrantsForUser,
  saveGrant,
  sealSecret,
} from './token-vault';

const KEY = Buffer.alloc(32, 7).toString('base64');
const NOW = 1_800_000_000_000;

interface Call {
  url: string;
  body: URLSearchParams;
}

/** A fake Google: records every call and answers refresh and revoke requests. */
function fakeGoogle(opts: { refuseRefresh?: boolean; refuseRevoke?: boolean } = {}) {
  const calls: Call[] = [];
  let n = 0;
  const f: Fetch = async (url, init) => {
    calls.push({ url, body: new URLSearchParams(String(init?.body ?? '')) });
    if (url === GOOGLE_REVOKE_URL) {
      return new Response('', { status: opts.refuseRevoke ? 400 : 200 });
    }
    if (url === GOOGLE_TOKEN_URL) {
      if (opts.refuseRefresh) return new Response('{}', { status: 400 });
      n += 1;
      return new Response(JSON.stringify({ access_token: `access-${n}`, expires_in: 3600 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    return new Response('', { status: 404 });
  };
  return { f, calls };
}

async function seedSession(env: SystemEnv, sid: string, sub = 'sub-1') {
  await env.DB.prepare(
    `INSERT INTO system_users (sub, email, created_at, updated_at) VALUES (?, ?, ?, ?)`,
  )
    .bind(sub, 'a@example.test', NOW, NOW)
    .run();
  await env.DB.prepare(
    `INSERT INTO system_sessions (id, user_sub, device, created_at, last_seen_at, expires_at)
     VALUES (?, ?, 'test', ?, ?, ?)`,
  )
    .bind(sid, sub, NOW, NOW, NOW + 86_400_000)
    .run();
}

const row = (env: SystemEnv, sid: string) =>
  env.DB.prepare(
    'SELECT refresh_token_enc, access_token_enc, access_expires_at FROM system_sessions WHERE id = ?',
  )
    .bind(sid)
    .first<{
      refresh_token_enc: string | null;
      access_token_enc: string | null;
      access_expires_at: number | null;
    }>();

let env: SystemEnv;

beforeEach(async () => {
  env = await fakeEnv({
    SESSION_ENC_KEY: KEY,
    GOOGLE_CLIENT_ID: 'client-id.test',
    GOOGLE_CLIENT_SECRET: 'client-secret-test',
  });
  await seedSession(env, 'sid-1');
});

describe('token vault encryption', () => {
  it('round-trips a secret and never stores it in plain text', async () => {
    const sealed = await sealSecret(KEY, 'refresh-abc');
    expect(sealed).not.toContain('refresh-abc');
    expect(await openSecret(KEY, sealed)).toBe('refresh-abc');
  });

  it('uses a fresh IV, so the same secret seals differently each time', async () => {
    expect(await sealSecret(KEY, 'x')).not.toBe(await sealSecret(KEY, 'x'));
  });

  it('returns null for a wrong key or a tampered value', async () => {
    const sealed = await sealSecret(KEY, 'refresh-abc');
    const other = Buffer.alloc(32, 9).toString('base64');
    expect(await openSecret(other, sealed)).toBeNull();
    const flipped = `${sealed.slice(0, -2)}${sealed.endsWith('A') ? 'B' : 'A'}${sealed.slice(-1)}`;
    expect(await openSecret(KEY, flipped)).toBeNull();
  });

  it('refuses a key that is not 32 bytes', async () => {
    const short = Buffer.alloc(16, 1).toString('base64');
    await expect(sealSecret(short, 'x')).rejects.toThrow(/32 bytes/);
  });
});

describe('saveGrant and accessTokenFor', () => {
  it('stores the refresh token encrypted on the session row', async () => {
    const saved = await saveGrant(env, 'sid-1', {
      refreshToken: 'refresh-plain',
      accessToken: 'access-first',
      expiresAt: NOW + 3_600_000,
    });
    expect(saved).toBe(true);
    const stored = await row(env, 'sid-1');
    expect(stored?.refresh_token_enc).toBeTruthy();
    expect(stored?.refresh_token_enc).not.toContain('refresh-plain');
    expect(stored?.access_token_enc).not.toContain('access-first');
  });

  it('does nothing without SESSION_ENC_KEY (fails closed)', async () => {
    const bare = await fakeEnv({ GOOGLE_CLIENT_ID: 'c', GOOGLE_CLIENT_SECRET: 's' });
    await seedSession(bare, 'sid-x');
    const saved = await saveGrant(bare, 'sid-x', {
      refreshToken: 'r',
      accessToken: 'a',
      expiresAt: NOW,
    });
    expect(saved).toBe(false);
    expect((await row(bare, 'sid-x'))?.refresh_token_enc).toBeNull();
    expect(await accessTokenFor(bare, 'sid-x', fakeGoogle().f, NOW)).toBeNull();
  });

  it('returns the cached access token while it is valid, without calling Google', async () => {
    await saveGrant(env, 'sid-1', {
      refreshToken: 'refresh-plain',
      accessToken: 'access-cached',
      expiresAt: NOW + 3_600_000,
    });
    const google = fakeGoogle();
    expect(await accessTokenFor(env, 'sid-1', google.f, NOW)).toBe('access-cached');
    expect(google.calls).toHaveLength(0);
  });

  it('refreshes with the refresh token once the access token has expired', async () => {
    await saveGrant(env, 'sid-1', {
      refreshToken: 'refresh-plain',
      accessToken: 'access-old',
      expiresAt: NOW + 1000,
    });
    const google = fakeGoogle();
    const later = NOW + 10 * 60_000;
    expect(await accessTokenFor(env, 'sid-1', google.f, later)).toBe('access-1');
    expect(google.calls).toHaveLength(1);
    expect(google.calls[0]?.url).toBe(GOOGLE_TOKEN_URL);
    expect(google.calls[0]?.body.get('grant_type')).toBe('refresh_token');
    expect(google.calls[0]?.body.get('refresh_token')).toBe('refresh-plain');
    expect(google.calls[0]?.body.get('client_secret')).toBe('client-secret-test');
    // The new access token is cached, so a second call does not refresh again.
    expect(await accessTokenFor(env, 'sid-1', google.f, later + 1000)).toBe('access-1');
    expect(google.calls).toHaveLength(1);
  });

  it('returns null when Google refuses the refresh token', async () => {
    await saveGrant(env, 'sid-1', { refreshToken: 'r', accessToken: null, expiresAt: NOW });
    expect(
      await accessTokenFor(env, 'sid-1', fakeGoogle({ refuseRefresh: true }).f, NOW),
    ).toBeNull();
  });
});

describe('revoking Google grants', () => {
  beforeEach(async () => {
    await saveGrant(env, 'sid-1', {
      refreshToken: 'refresh-to-revoke',
      accessToken: null,
      expiresAt: NOW,
    });
  });

  it('revokes the refresh token at Google on sign-out and clears it locally', async () => {
    const google = fakeGoogle();
    expect(await revokeGoogleGrants(env, ['sid-1'], google.f)).toBe(1);
    expect(google.calls).toHaveLength(1);
    expect(google.calls[0]?.url).toBe('https://oauth2.googleapis.com/revoke');
    expect(google.calls[0]?.body.get('token')).toBe('refresh-to-revoke');
    expect((await row(env, 'sid-1'))?.refresh_token_enc).toBeNull();
  });

  it('revokes every session of an account on revoke-all', async () => {
    const google = fakeGoogle();
    expect(await revokeGoogleGrantsForUser(env, 'sub-1', google.f)).toBe(1);
    expect(google.calls[0]?.body.get('token')).toBe('refresh-to-revoke');
    expect((await row(env, 'sid-1'))?.refresh_token_enc).toBeNull();
  });

  it('clears the local copy even when Google cannot be reached', async () => {
    const google = fakeGoogle({ refuseRevoke: true });
    expect(await revokeGoogleGrants(env, ['sid-1'], google.f)).toBe(0);
    expect((await row(env, 'sid-1'))?.refresh_token_enc).toBeNull();
  });

  it('does nothing for an empty list', async () => {
    const google = fakeGoogle();
    expect(await revokeGoogleGrants(env, [], google.f)).toBe(0);
    expect(google.calls).toHaveLength(0);
  });
});
