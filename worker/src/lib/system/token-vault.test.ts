import { describe, expect, it, vi } from 'vitest';
import { b64urlDecode, b64urlEncode } from './crypto';
import type { Fetch } from './google';
import {
  GOOGLE_REVOKE_URL,
  GOOGLE_TOKEN_URL,
  openSecret,
  refreshAccessToken,
  revokeGoogleToken,
  sealSecret,
} from './token-vault';

const key = (fill: number) => b64urlEncode(new Uint8Array(32).fill(fill));
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('sealSecret / openSecret', () => {
  it('round-trips and uses a fresh IV for each value', async () => {
    const a = await sealSecret(key(1), 'refresh-token');
    const b = await sealSecret(key(1), 'refresh-token');
    expect(a).not.toBe(b);
    expect(await openSecret(key(1), a)).toBe('refresh-token');
  });

  it('returns null for a wrong key or a tampered value, never throws', async () => {
    const sealed = await sealSecret(key(1), 'secret');
    expect(await openSecret(key(2), sealed)).toBeNull();
    // Flip one byte of the ciphertext. Rewriting the last base64 characters is not enough: they can
    // already hold those bits (1 run in 256), and then nothing was tampered with.
    const bytes = b64urlDecode(sealed);
    bytes[20] = (bytes[20] ?? 0) ^ 0xff;
    expect(await openSecret(key(1), b64urlEncode(bytes))).toBeNull();
    expect(await openSecret(key(1), 'not-a-sealed-value')).toBeNull();
  });

  it('rejects a key that is not 32 bytes', async () => {
    await expect(sealSecret(b64urlEncode(new Uint8Array(8)), 'x')).rejects.toThrow('32 bytes');
  });
});

describe('refreshAccessToken', () => {
  const env = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' };

  it('exchanges a refresh token and computes the expiry', async () => {
    const f = vi.fn<Fetch>(async () =>
      json({ access_token: 'at', expires_in: 100, refresh_token: 'rt2' }),
    );
    const out = await refreshAccessToken(env, 'rt', f, 1000);
    expect(out).toEqual({ accessToken: 'at', expiresAt: 101_000, refreshToken: 'rt2' });
    const [url, init] = f.mock.calls[0] ?? [];
    expect(url).toBe(GOOGLE_TOKEN_URL);
    expect(String(init?.body)).toContain('grant_type=refresh_token');
  });

  it('defaults to one hour and no rotated refresh token', async () => {
    const f: Fetch = async () => json({ access_token: 'at' });
    expect(await refreshAccessToken(env, 'rt', f, 0)).toEqual({
      accessToken: 'at',
      expiresAt: 3_600_000,
      refreshToken: null,
    });
  });

  it('is null when Google refuses or sends no access token', async () => {
    expect(await refreshAccessToken(env, 'rt', async () => json({}, 400))).toBeNull();
    expect(await refreshAccessToken(env, 'rt', async () => json({}))).toBeNull();
  });
});

describe('revokeGoogleToken', () => {
  it('reports success and failure without throwing', async () => {
    const f = vi.fn<Fetch>(async () => new Response('', { status: 200 }));
    expect(await revokeGoogleToken('t', f)).toBe(true);
    expect(f.mock.calls[0]?.[0]).toBe(GOOGLE_REVOKE_URL);
    expect(await revokeGoogleToken('t', async () => new Response('', { status: 400 }))).toBe(false);
    expect(
      await revokeGoogleToken('t', async () => {
        throw new Error('offline');
      }),
    ).toBe(false);
  });
});
