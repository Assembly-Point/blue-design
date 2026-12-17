/**
 * env.ts: the bindings the Worker receives from Cloudflare
 * Cloudflare gives the Worker an object of bindings (database, cache, static assets, file storage and settings), and this file describes its shape.
 * DB is the D1 database and CACHE is the KV namespace, both required, while ASSETS serves the built site.
 * FILES is an optional R2 bucket for user uploads, so an app works without it until the binding is added in wrangler.jsonc.
 * ALLOWED_ORIGINS lists extra origins that may call the API with cookies, and when it is unset only same-origin calls pass.
 * The binding names must match wrangler.jsonc exactly, or the Worker reads undefined at runtime.
 * Every route receives this type, so a new binding is added here first.
 */

export interface Env {
  DB: D1Database;
  CACHE: KVNamespace;
  ASSETS: Fetcher;
  /** R2 bucket for user uploads. Optional: bind it in wrangler.jsonc (r2_buckets) before use. */
  FILES?: R2Bucket;
  /** Comma separated extra origins allowed to call the API with credentials. Unset: same-origin only. */
  ALLOWED_ORIGINS?: string;
  /** Anthropic API key for the assistant (wrangler secret). Unset: POST /ai/chat answers 503. */
  ANTHROPIC_API_KEY?: string;
  /** VAPID public key (base64url), shared with the browser. Unset: GET /push/key answers 503. */
  VAPID_PUBLIC_KEY?: string;
  /** VAPID private scalar (base64url, wrangler secret). Unset: POST /push/send answers 503. */
  VAPID_PRIVATE_KEY?: string;
  /** VAPID contact, a mailto: or https: URL. */
  VAPID_SUBJECT?: string;
  /** Bearer token that lets an admin call POST /push/send (wrangler secret). Unset: the route answers 503. */
  PUSH_ADMIN_TOKEN?: string;
}
