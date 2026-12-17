# APDS Worker

Hono on Cloudflare Workers, Zod via `@hono/zod-openapi`, D1, KV. OpenAPI at `/design/api/openapi.json`, Scalar docs at `/design/api/docs`.

## System routes (`src/routes/system`, `src/lib/system`)

Auth, accounts, sessions, roadmap votes, service status and build info. Typed client and TanStack Query hooks live in `packages/system-client`.

| Route                                                                                         | What                                                                              |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `GET /auth/login?returnTo=`                                                                   | Google OIDC with PKCE (302 to Google)                                             |
| `GET /auth/callback`                                                                          | Verifies state, PKCE, id token signature, nonce; creates a D1 session             |
| `GET /auth/me`, `POST /auth/switch`, `POST /auth/logout`                                      | Multi-account: several accounts per browser, one active                           |
| `PATCH /account/profile`                                                                      | Display name                                                                      |
| `GET /account/sessions`, `DELETE /account/sessions/{id}`, `POST /account/sessions/revoke-all` | Device list, revoke one, sign out everywhere                                      |
| `GET /roadmap`, `PUT /roadmap/{id}/vote`, `PATCH /roadmap/{id}`                               | Votes (signed-in user or server-issued `apds_voter` cookie), admin status changes |
| `GET /status`                                                                                 | Verdict plus rows for D1, KV, Cloudflare, GitHub, Google; KV cache 60 s           |
| `GET /build`                                                                                  | Version, build time, latest GitHub Actions run with ETA                           |

### Settings (Worker secrets and vars, never in the repo)

Sign-in is closed unless the first three are set. Set secrets with `wrangler secret put NAME`.

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: OAuth web client. Redirect URI: `https://alderoberge.com/design/api/auth/callback`.
- `SESSION_SECRET`: at least 32 random characters. Signs session and state cookies.
- `ALLOWED_EMAILS` (optional): comma separated. Empty means any verified Google account may sign in.
- `ADMIN_EMAILS` (optional): who may change roadmap statuses. Falls back to `ALLOWED_EMAILS`.
- `GITHUB_REPO` (`owner/name`), `GITHUB_TOKEN` (optional, read-only): for `/build`.
- `BUILD_VERSION`, `BUILD_TIME`, `BUILD_COMMIT`: injected at deploy time.
- `STATUS_SERVICES` (optional): JSON array of `{ id, name, group?, kind: "statuspage"|"probe", url, page? }` replacing the default third-party list.

### Wiring

- Migration `migrations/0010_system_routes.sql` (tables `system_users`, `system_sessions`, `roadmap_items`, `roadmap_votes`, `status_history`).
- Mount: `app.route('/', systemRoutes)` in `src/index.ts`.
- Uptime history needs a cron: add `"triggers": { "crons": ["*/5 * * * *"] }` to `wrangler.jsonc` and a `scheduled(_e, env, ctx) { ctx.waitUntil(systemScheduled(env)) }` handler exporting `systemScheduled` from `src/routes/system`.

### Tests

`npx vitest run worker/src` (uses `node:sqlite` as D1 and mocked `fetch`; no network).
