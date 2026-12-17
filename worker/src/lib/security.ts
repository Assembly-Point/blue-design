/**
 * security.ts: the API protections that apply to every request
 * This file holds the cross-cutting safety rules: security headers, the CORS allowlist, the Origin check against CSRF, and a rate limit.
 * API_CSP, DOCS_CSP and APP_CSP are the content security policies for JSON, the Scalar docs page and the site, each as strict as it can be.
 * cors only answers origins that appear in ALLOWED_ORIGINS or the request host, so a random website cannot call the API with cookies.
 * csrf refuses state-changing requests whose Origin does not match, which stops a hostile page from acting for a signed-in user.
 * rateLimit counts hits in KV per key and window, and it answers 429 when a client goes over the limit.
 * Routes add these as middleware, so a new route is protected by mounting it, not by remembering to check.
 */

import type { Context, MiddlewareHandler } from 'hono';
import type { Env } from '../env';

type E = { Bindings: Env };
const SAFE = ['GET', 'HEAD', 'OPTIONS'];

/** JSON API responses load nothing, so the policy is as tight as it gets. */
export const API_CSP =
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
/** Scalar docs need their own script and styles. */
export const DOCS_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'";
/** The built apps: same-origin scripts (three.js workers via blob:), inline styles from Tailwind/React. */
export const APP_CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' blob: data:; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

export function applySecurityHeaders(h: Headers, csp: string) {
  h.set('Content-Security-Policy', csp);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('X-Frame-Options', 'DENY');
  h.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}

export const securityHeaders: MiddlewareHandler<E> = async (c, next) => {
  await next();
  applySecurityHeaders(
    c.res.headers,
    new URL(c.req.url).pathname.endsWith('/docs') ? DOCS_CSP : API_CSP,
  );
};

/** Extra origins allowed to call the API with credentials. Empty (the default) means same-origin only. */
export const allowedOrigins = (env: Env): string[] =>
  (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const originAllowed = (c: Context<E>, origin: string) =>
  origin === new URL(c.req.url).origin || allowedOrigins(c.env).includes(origin);

/** CORS: no headers for same-origin traffic; credentialed headers only for allowlisted origins. */
export const cors: MiddlewareHandler<E> = async (c, next) => {
  const origin = c.req.header('origin');
  const foreign = origin && origin !== new URL(c.req.url).origin;
  const ok = foreign && allowedOrigins(c.env).includes(origin);
  if (c.req.method === 'OPTIONS') {
    if (!ok) return c.body(null, foreign ? 403 : 204);
    return c.body(null, 204, {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Max-Age': '600',
      Vary: 'Origin',
    });
  }
  await next();
  if (ok) {
    c.res.headers.set('Access-Control-Allow-Origin', origin);
    c.res.headers.set('Access-Control-Allow-Credentials', 'true');
    c.res.headers.append('Vary', 'Origin');
  }
};

/** Every write must come from our own origin (or an allowlisted one). Browsers always send Origin on writes. */
export const csrf: MiddlewareHandler<E> = async (c, next) => {
  if (SAFE.includes(c.req.method)) return next();
  const origin = c.req.header('origin');
  if (origin ? !originAllowed(c, origin) : c.req.header('sec-fetch-site') === 'cross-site')
    return c.json({ error: 'Cross-site request refused' }, 403);
  return next();
};

const clientIp = (c: Context<E>) => c.req.header('cf-connecting-ip') ?? 'local';

/** Fixed-window counter in KV. Not atomic, which is fine for abuse brakes (not for billing). */
export async function hit(
  kv: KVNamespace,
  key: string,
  limit: number,
  windowSec: number,
  now = Date.now(),
) {
  const slot = Math.floor(now / 1000 / windowSec);
  const k = `rl:${key}:${slot}`;
  const used = Number((await kv.get(k)) ?? 0);
  if (used >= limit)
    return { ok: false as const, retryAfter: windowSec - (Math.floor(now / 1000) % windowSec) };
  await kv.put(k, String(used + 1), { expirationTtl: Math.max(60, windowSec * 2) });
  return { ok: true as const, retryAfter: 0 };
}

export const rateLimit =
  (name: string, limit: number, windowSec: number, methods?: string[]): MiddlewareHandler<E> =>
  async (c, next) => {
    if (methods && !methods.includes(c.req.method)) return next();
    const r = await hit(c.env.CACHE, `${name}:${clientIp(c)}`, limit, windowSec).catch(() => null);
    // KV down: fail open, the other guards (per-voter cap, sessions) still hold.
    if (r && !r.ok) {
      c.header('Retry-After', String(r.retryAfter));
      return c.json({ error: 'Too many requests, slow down' }, 429);
    }
    return next();
  };
