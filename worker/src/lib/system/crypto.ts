/**
 * crypto.ts: the small cryptography toolkit for sessions and cookies
 * Sessions and sign-in state use signed tokens, and this file provides the primitives: random tokens, hashes and signatures.
 * randomToken makes a URL-safe random string from the Web Crypto API, and b64urlEncode and b64urlDecode convert bytes to and from it.
 * sha256b64url hashes text, which lets the server store a fingerprint instead of the secret itself.
 * signToken and verifyToken use HMAC with the session secret, so a cookie cannot be forged or changed.
 * Everything runs on Web Crypto, so it works in the Worker, in Node tests and in the browser alike.
 * The secret comes from the environment (SESSION_SECRET), never from the repository.
 * It also supplies the PKCE helpers (random verifier, sha256b64url challenge) used by the Google sign-in flow.
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64urlEncode(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(s: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;
}

export const randomToken = (bytes = 32): string =>
  b64urlEncode(crypto.getRandomValues(new Uint8Array(bytes)));

export async function sha256b64url(text: string): Promise<string> {
  return b64urlEncode(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(text))));
}

const hmacKey = (secret: string, usage: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    usage,
  ]);

export async function signToken(
  secret: string,
  claims: Record<string, unknown>,
  ttlSeconds: number,
  nowMs = Date.now(),
): Promise<string> {
  const iat = Math.floor(nowMs / 1000);
  const head = b64urlEncode(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64urlEncode(enc.encode(JSON.stringify({ ...claims, iat, exp: iat + ttlSeconds })));
  const sig = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(secret, 'sign'),
    enc.encode(`${head}.${body}`),
  );
  return `${head}.${body}.${b64urlEncode(new Uint8Array(sig))}`;
}

/** Claims of a valid, unexpired token, or null. Never throws on bad input. */
export async function verifyToken(
  secret: string,
  token: string,
  nowMs = Date.now(),
): Promise<Record<string, unknown> | null> {
  try {
    const [head, body, sig, extra] = token.split('.');
    if (!head || !body || !sig || extra !== undefined) return null;
    if ((JSON.parse(dec.decode(b64urlDecode(head))) as { alg?: string }).alg !== 'HS256')
      return null;
    const ok = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret, 'verify'),
      b64urlDecode(sig),
      enc.encode(`${head}.${body}`),
    );
    if (!ok) return null;
    const claims = JSON.parse(dec.decode(b64urlDecode(body))) as Record<string, unknown>;
    if (typeof claims.exp !== 'number' || claims.exp * 1000 <= nowMs) return null;
    return claims;
  } catch {
    return null;
  }
}
