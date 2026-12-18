# Review: Worker API is thin; TanStack Query not used in packages

## Asked

Monitor review. Stack set by Alex: Hono, Zod, Drizzle/D1, OpenAPI+Scalar, OTel, Google sign-in, TanStack Query, client prediction + reconciliation.

## Evidence

- `worker/src/index.ts` defines routes inline (health, items) beside the router; only `routes/vetos.ts` is split out. `lib/system/{google,sessions,status}.ts` exist, check they are all routed, documented in OpenAPI and tested.
- TanStack Query appears only in apps (demo, site); `@blue-design/core/sync.ts` is a hand-rolled store. Two data-fetching idioms will diverge.
- `worker/src` has no tests visible; auth, sessions, vote integrity (one vote per user) need them.
## Plan

- [x] One file per route group under `worker/src/routes/` (health, items, vetos, roadmap, status, auth, security); `index.ts` only mounts them (e810796)
- [x] Every route declared with `createRoute` + Zod so OpenAPI is complete; add a test that fails when a mounted route is missing from the spec (e810796)
- [x] Generate a typed client from the spec (or Hono RPC types) into `@blue-design/core`, so apps never hand-write fetch ((types inferred from Zod, shared `createApiCall` in `packages/core/src/api.ts`))
- [x] Decide and document: TanStack Query for server cache, `core/sync` only for optimistic mutation queue + reconciliation; provide `useSyncedQuery` that composes them (docs/ARCHITECTURE.md, `useSyncedQuery`)
- [x] Worker tests with `@cloudflare/vitest-pool-workers` or Miniflare: auth callback, session expiry, vote dedupe, rate limit, CSRF (e810796 (Vitest + node:sqlite fake env, no Miniflare))
- [x] Security headers, CORS allowlist, rate limiting on vote/auth routes (e810796)
## Done when

OpenAPI test green; auth and vote tests exist; apps use the generated client.

Progress: secrets script `scripts/setup-worker-secrets.ps1` + `setup-secrets.bat` added; no new D1 migration, nothing to apply. Adoption done: demo uses `useSyncedQuery` (SyncDemo); `itemsTransport`, site `systemApi`/`data` and vetos `api` use `createApiCall`. Vetos write was already admin-only (POST 401/403, ADMIN_EMAILS); added tests for non-admin 403 and owner 200 plus a sign-in prompt in the vetos SyncBadge. Not adopted: site and vetos keep plain useQuery/zustand (no offline entity list there). `worker/src/app.test.ts` needs routes/files and routes/docs, missing on main at the time (another session).
