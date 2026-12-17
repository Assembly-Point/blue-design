# Review: Worker API is thin; TanStack Query not used in packages
## Asked
Monitor review. Stack set by Alex: Hono, Zod, Drizzle/D1, OpenAPI+Scalar, OTel, Google sign-in, TanStack Query, client prediction + reconciliation.
## Evidence
- `worker/src/index.ts` defines routes inline (health, items) beside the router; only `routes/vetos.ts` is split out. `lib/system/{google,sessions,status}.ts` exist, check they are all routed, documented in OpenAPI and tested.
- TanStack Query appears only in apps (demo, site); `@apds/core/sync.ts` is a hand-rolled store. Two data-fetching idioms will diverge.
- `worker/src` has no tests visible; auth, sessions, vote integrity (one vote per user) need them.
## Plan
- [ ] One file per route group under `worker/src/routes/` (health, items, vetos, roadmap, status, auth, security); `index.ts` only mounts them
- [ ] Every route declared with `createRoute` + Zod so OpenAPI is complete; add a test that fails when a mounted route is missing from the spec
- [ ] Generate a typed client from the spec (or Hono RPC types) into `@apds/core`, so apps never hand-write fetch
- [ ] Decide and document: TanStack Query for server cache, `core/sync` only for optimistic mutation queue + reconciliation; provide `useSyncedQuery` that composes them
- [ ] Worker tests with `@cloudflare/vitest-pool-workers` or Miniflare: auth callback, session expiry, vote dedupe, rate limit, CSRF
- [ ] Security headers, CORS allowlist, rate limiting on vote/auth routes
## Done when
OpenAPI test green; auth and vote tests exist; apps use the generated client.
