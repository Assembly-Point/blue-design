export interface Env {
  DB: D1Database;
  CACHE: KVNamespace;
  ASSETS: Fetcher;
  /** R2 bucket for user uploads. Optional: bind it in wrangler.jsonc (r2_buckets) before use. */
  FILES?: R2Bucket;
  /** Comma separated extra origins allowed to call the API with credentials. Unset: same-origin only. */
  ALLOWED_ORIGINS?: string;
}
