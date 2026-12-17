export interface Env {
  DB: D1Database;
  CACHE: KVNamespace;
  ASSETS: Fetcher;
  /** Comma separated extra origins allowed to call the API with credentials. Unset: same-origin only. */
  ALLOWED_ORIGINS?: string;
}
