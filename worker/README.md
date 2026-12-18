# Blue Design Worker

Hono on Cloudflare Workers, Zod via `@hono/zod-openapi`, D1, KV. OpenAPI at `/design/api/openapi.json`, Scalar docs at `/design/api/docs`.

## System routes (`src/routes/system`, `src/lib/system`)

Auth, accounts, sessions, roadmap votes, service status and build info. Typed client and TanStack Query hooks live in `packages/system-client`.

| Route                                                                                         | What                                                                                     |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /auth/login?returnTo=`                                                                   | Google OIDC with PKCE (302 to Google)                                                    |
| `GET /auth/callback`                                                                          | Verifies state, PKCE, id token signature, nonce; creates a D1 session                    |
| `GET /auth/me`, `POST /auth/switch`, `POST /auth/logout`                                      | Multi-account: several accounts per browser, one active                                  |
| `PATCH /account/profile`                                                                      | Display name                                                                             |
| `GET /account/sessions`, `DELETE /account/sessions/{id}`, `POST /account/sessions/revoke-all` | Device list, revoke one, sign out everywhere                                             |
| `GET /roadmap`, `PUT /roadmap/{id}/vote`, `PATCH /roadmap/{id}`                               | Votes (signed-in user or server-issued `blue_design_voter` cookie), admin status changes |
| `GET /status`                                                                                 | Verdict plus rows for D1, KV, Cloudflare, GitHub, Google; KV cache 60 s                  |
| `GET /build`                                                                                  | Version, build time, latest GitHub Actions run with ETA                                  |

### Settings (Worker secrets and vars, never in the repo)

Sign-in is closed unless the first three are set. The owner sets these five as Worker secrets (nobody else enters them):

| Secret                 | What                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| `GOOGLE_CLIENT_ID`     | OAuth web client id                                                       |
| `GOOGLE_CLIENT_SECRET` | OAuth web client secret                                                   |
| `SESSION_SECRET`       | At least 32 random characters. Signs session and state cookies            |
| `ADMIN_EMAILS`         | Comma separated: who may change roadmap statuses                          |
| `ALLOWED_EMAILS`       | Comma separated: who may sign in. Empty means any verified Google account |

Run `.\setup-secrets.bat` (calls `scripts\setup-worker-secrets.ps1`): it prompts for each value without echo, pipes it to `wrangler secret put`, and is resumable (secrets already set are skipped; answer `y` to replace). The Google redirect URI to register is `https://alderoberge.com/design/api/auth/callback`.

Other settings:

- `ALLOWED_ORIGINS` (optional var): comma separated origins allowed to call the API with credentials. Unset means same-origin only.
- `GITHUB_REPO` (`owner/name`), `GITHUB_TOKEN` (optional, read-only): for `/build`.
- `BUILD_VERSION`, `BUILD_TIME`, `BUILD_COMMIT`: injected at deploy time.
- `STATUS_SERVICES` (optional): JSON array of `{ id, name, group?, kind: "statuspage"|"probe", url, page? }` replacing the default third-party list.

### Layout

`src/app.ts` only mounts: `routes/health.ts`, `routes/items.ts`, and `routes/system/{auth,account,roadmap,status}.ts`. `src/index.ts` adds the `scheduled` cron (`*/5 * * * *` in `wrangler.jsonc`) that records the uptime history.

### Security

`src/lib/security.ts`: security headers on every answer (CSP, nosniff, Referrer-Policy, frame-ancestors none), CORS allowlist, Origin check on every write, KV rate limit (vote: 60/min, auth: 30/min per IP). Every route is declared with `createRoute` and Zod; `src/app.test.ts` fails when a mounted route is missing from the OpenAPI spec.

### Migrations

Tables from `migrations/0010_system_routes.sql`: `system_users`, `system_sessions`, `roadmap_items`, `roadmap_votes`, `status_history`. Apply with `npx wrangler d1 migrations apply apds --remote`.

### Tests

`npx vitest run worker/src` (uses `node:sqlite` as D1 and mocked `fetch`; no network).
