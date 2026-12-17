/**
 * google.ts: the Google sign-in flow and the rules about who may get in
 * This file runs the OpenID sign-in with Google: it builds the redirect, checks the callback, and reads the verified identity.
 * startGoogleSignIn sends the person to Google with a fresh state value, and finishGoogleSignIn checks that value and exchanges the code for an identity.
 * isConfigured says whether sign-in is set up at all, and isEmailAllowed and isAdmin apply the allowlists from the environment.
 * safeReturnPath accepts only paths on this site after sign-in, so the login cannot be used to redirect people to another website.
 * NotAllowedError and SignInError are the two failures the routes turn into clear answers for the user.
 * The Fetch type is injected, so tests can fake Google without any network call.
 * Closed by default: without a client id, a secret and a long SESSION_SECRET (MIN_SESSION_SECRET) nobody can sign in. The flow is authorization code with PKCE.
 */

import { b64urlDecode, randomToken, sha256b64url, signToken, verifyToken } from './crypto';
import { MIN_SESSION_SECRET, type SystemEnv } from './env';

const GOOGLE = {
  authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
  jwks: 'https://www.googleapis.com/oauth2/v3/certs',
  issuers: ['https://accounts.google.com', 'accounts.google.com'],
};
/** The scopes asked at sign-in; the Connected services list shows exactly these. */
export const GOOGLE_SIGNIN_SCOPES = ['openid', 'email', 'profile'] as const;
const dec = new TextDecoder();
const enc = new TextEncoder();

export type Fetch = (input: string, init?: RequestInit) => Promise<Response>;
/** The tokens Google returned with the sign-in code; the refresh token is kept encrypted. */
export interface GoogleGrant {
  refreshToken: string | null;
  accessToken: string | null;
  expiresAt: number;
}
export class NotAllowedError extends Error {}
export class SignInError extends Error {}

export interface GoogleIdentity {
  sub: string;
  email: string;
  name: string | null;
  picture: string | null;
}

export const csv = (v: string | undefined): string[] =>
  (v ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export function isConfigured(env: SystemEnv): boolean {
  return Boolean(
    env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET &&
      (env.SESSION_SECRET?.length ?? 0) >= MIN_SESSION_SECRET,
  );
}

/** Empty allowlist means any verified Google account may sign in. */
export function isEmailAllowed(env: SystemEnv, email: string): boolean {
  const list = csv(env.ALLOWED_EMAILS);
  return list.length === 0 || list.includes(email.toLowerCase());
}

export function isAdmin(env: SystemEnv, email: string): boolean {
  const list = csv(env.ADMIN_EMAILS ?? env.ALLOWED_EMAILS);
  return list.includes(email.toLowerCase());
}

/** A same-origin path only: blocks open redirects such as `//evil.test` or `https://evil.test`. */
export function safeReturnPath(raw: string | null | undefined): string {
  if (!raw || raw.length > 300) return '/design/';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/design/';
  return raw;
}

export const redirectUri = (origin: string) => `${origin}/design/api/auth/callback`;

export interface SignInOptions {
  /** Add account: Google shows the account chooser and asks consent, so a refresh token is issued. */
  addAccount?: boolean;
  /** The sign-in runs in a popup: the callback answers with a page that posts the result to the opener. */
  popup?: boolean;
}

export async function startGoogleSignIn(
  env: SystemEnv,
  origin: string,
  returnTo: string | null,
  options: SignInOptions = {},
): Promise<{ location: string; state: string }> {
  if (!isConfigured(env)) throw new SignInError('Google sign-in is not configured');
  const verifier = randomToken();
  const nonce = randomToken();
  const state = await signToken(
    env.SESSION_SECRET as string,
    { verifier, nonce, ret: safeReturnPath(returnTo), popup: options.popup === true },
    600,
  );
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID as string,
    redirect_uri: redirectUri(origin),
    response_type: 'code',
    scope: GOOGLE_SIGNIN_SCOPES.join(' '),
    access_type: 'offline',
    state,
    nonce,
    code_challenge: await sha256b64url(verifier),
    code_challenge_method: 'S256',
  });
  if (options.addAccount) params.set('prompt', 'select_account consent');
  return { location: `${GOOGLE.authorize}?${params}`, state };
}

/** Whether a signed state came from a popup sign-in. Works on the callback even when sign-in failed. */
export async function isPopupState(env: SystemEnv, state: string | null): Promise<boolean> {
  if (!state || !env.SESSION_SECRET) return false;
  return (await verifyToken(env.SESSION_SECRET, state))?.popup === true;
}

async function verifyIdToken(
  idToken: string,
  clientId: string,
  f: Fetch,
  nowMs: number,
): Promise<Record<string, unknown>> {
  const [head, body, sig, extra] = idToken.split('.');
  if (!head || !body || !sig || extra !== undefined)
    throw new SignInError('Malformed identity token');
  const header = JSON.parse(dec.decode(b64urlDecode(head))) as { alg?: string; kid?: string };
  if (header.alg !== 'RS256' || !header.kid)
    throw new SignInError('Unexpected identity token algorithm');
  const res = await f(GOOGLE.jwks);
  if (!res.ok) throw new SignInError("Could not load Google's signing keys");
  const jwk = ((await res.json()) as { keys?: (JsonWebKey & { kid?: string })[] }).keys?.find(
    (k) => k.kid === header.kid,
  );
  if (!jwk) throw new SignInError('Identity token signed by an unknown key');
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const ok = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    b64urlDecode(sig),
    enc.encode(`${head}.${body}`),
  );
  if (!ok) throw new SignInError('Identity token signature is invalid');
  const claims = JSON.parse(dec.decode(b64urlDecode(body))) as Record<string, unknown>;
  if (typeof claims.iss !== 'string' || !GOOGLE.issuers.includes(claims.iss))
    throw new SignInError('Identity token issuer is wrong');
  const aud = claims.aud;
  if (!(aud === clientId || (Array.isArray(aud) && aud.includes(clientId))))
    throw new SignInError('Identity token is for another app');
  if (Array.isArray(aud) && aud.length > 1 && claims.azp !== clientId)
    throw new SignInError('Identity token was issued to another party');
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= nowMs)
    throw new SignInError('Identity token expired');
  return claims;
}

/** Completes the callback. Throws NotAllowedError for a verified account that is not allowed. */
export async function finishGoogleSignIn(
  env: SystemEnv,
  url: URL,
  stateCookie: string,
  f: Fetch = fetch,
  nowMs = Date.now(),
): Promise<{ identity: GoogleIdentity; ret: string; popup: boolean; grant: GoogleGrant }> {
  if (!isConfigured(env)) throw new SignInError('Google sign-in is not configured');
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state) throw new SignInError('Sign-in did not return an authorization code');
  if (!stateCookie || stateCookie !== state)
    throw new SignInError('Sign-in was not started in this browser');
  const claims = await verifyToken(env.SESSION_SECRET as string, state, nowMs);
  if (!claims || typeof claims.verifier !== 'string' || typeof claims.nonce !== 'string')
    throw new SignInError('Bad or expired sign-in state');

  const tokenRes = await f(GOOGLE.token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID as string,
      client_secret: env.GOOGLE_CLIENT_SECRET as string,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri(url.origin),
      code_verifier: claims.verifier,
    }),
  });
  if (!tokenRes.ok) throw new SignInError('Google rejected the authorization code');
  const tokens = (await tokenRes.json()) as {
    id_token?: string;
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  const idToken = tokens.id_token;
  if (!idToken) throw new SignInError('Google did not return an identity token');

  const id = await verifyIdToken(idToken, env.GOOGLE_CLIENT_ID as string, f, nowMs);
  if (id.nonce !== claims.nonce) throw new SignInError('Sign-in nonce did not match');
  const email = id.email;
  if (typeof email !== 'string' || id.email_verified !== true)
    throw new SignInError('Google did not share a verified email address');
  if (typeof id.sub !== 'string') throw new SignInError('Identity token has no subject');
  if (!isEmailAllowed(env, email)) throw new NotAllowedError(email);
  return {
    identity: {
      sub: id.sub,
      email,
      name: typeof id.name === 'string' ? id.name : null,
      picture: typeof id.picture === 'string' ? id.picture : null,
    },
    ret: safeReturnPath(typeof claims.ret === 'string' ? claims.ret : null),
    popup: claims.popup === true,
    grant: {
      refreshToken: tokens.refresh_token ?? null,
      accessToken: tokens.access_token ?? null,
      expiresAt: nowMs + (tokens.expires_in ?? 3600) * 1000,
    },
  };
}
