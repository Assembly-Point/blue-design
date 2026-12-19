# Architecture

## Data fetching

Decision: **TanStack Query owns server state; `@blue-design/core` sync owns only the optimistic mutation queue and its reconciliation.** Apps never hand-write `fetch`.

| Concern | Owner | Where |
| --- | --- | --- |
| Fetch wrapper, `ApiError`, same-origin cookies | `createApiCall` | `packages/core/src/api.ts` |
| Types shared with the Worker | Zod schemas, inferred with `z.infer` | `packages/system-schemas/src/index.ts`, `packages/core/src/schemas.ts`, re-exported by `packages/system-client/src/types.ts` |
| Typed client per API group | `createSystemClient` | `packages/system-client/src/client.ts` |
| Server cache, refetch, polling, invalidation | TanStack Query hooks | `packages/system-client/src/hooks.ts` |
| Offline outbox, retry with backoff, prediction, rollback, reconciliation | `createSyncStore` | `packages/core/src/sync.ts` |
| Both together for a list the user edits | `useSyncedQuery(store, key)` | `packages/system-client/src/synced.ts` |

Rules:
- Read-mostly data (me, roadmap, status, build): `useQuery` hooks. Simple one-shot optimistic edits (a vote): `useMutation` with `onMutate` and rollback, as in `voteMutationOptions`.
- Data the user edits offline (a list of items): a sync store, read through `useSyncedQuery`. The query fetches the server list into the store (`refresh`), the store replays queued changes on top, and every store change is mirrored into the query cache, so components only ever read the cache.
- Types come from the Zod schemas. Add a field in the schema and both Worker and client see it; the OpenAPI document (`/design/api/openapi.json`) is generated from the same schemas, and a test fails when a mounted route is missing from it.
- The Worker enforces what the client cannot: voter identity comes from a server-issued cookie, never a header; writes check `Origin`; vote and auth routes are rate limited.

## Package layers
A package may import (in `package.json` or in source) only from a **strictly lower** layer. `node scripts/check-layers.mjs` enforces it in `npm run check` and in CI; a new package must be given a layer in that script. Apps and the Worker sit above every layer.

| Layer | Packages | Rule |
| --- | --- | --- |
| L-2 | `core` | Schemas, sync store, storage layer. Imports nothing from `@blue-design`. |
| L-1 | `i18n` | Catalogs, locale rules and the `t()` hooks every package uses for its text. Imports only `core`, and `tokens` may import it. |
| L0 | `tokens`, `variants` | Design tokens and variant registry. They may use `core` and `i18n` only. |
| L1 | `ui`, `system-client`, `meta` | UI primitives (button, dialog, theme, fuzzy search), typed API client, social-card meta. |
| L2 | `commands`, `audio`, `systems` | Feature packages. They may use L0 and L1 only, never each other. |
| L3 | `feedback`, `data` | Toasts, bell, inbox, and the data views (Kanban uses the `commands` context menu). |
| L4 | `adaptive` | Economy and quality adaptation (uses `feedback`). |
| L5 | `charts`, `three`, `shell` | Systems that compose the layers below. |

When two L2 packages need each other, move the shared part down to L1 instead of adding an edge.

## Server and browser code
`@blue-design/meta` has two entries so a browser bundle never pulls Hono or resvg-wasm:
- `@blue-design/meta` (also `@blue-design/meta/client`): `buildMeta`, `Meta`, HTML rewriting, SEO, card tokens. Safe in the browser.
- `@blue-design/meta/server`: `ogRoute` (Hono) and `svgToPng` (resvg-wasm). Workers and Node only.

## Tree shaking
Every package sets `sideEffects` to its CSS files (`@blue-design/ui` also lists its two `.mjs` build helpers), and exposes a subpath `exports` map, so bundlers drop whatever an app does not import.

## Storage
Decision: **every browser-stored value goes through `@blue-design/core/storage`**; nothing else touches `localStorage` or `sessionStorage` (`scripts/check-storage.mjs` fails the build).
- `registerKey({ key, version, schema (Zod), migrate, exportable, label, format, prefix })` declares a key and returns a handle (`get`, `set`, `update`, `remove`, `subscribe`, `at(id)` for families such as `apds.split.v1.<id>`). Old data is migrated (`migrate(old, oldVersion)`, 0 when it had no version) or replaced by the fallback; data from a newer build is left alone.
- Adapters: `localAdapter()` (never throws: private mode and a full quota keep the value in memory for the session and report through `onStorageIssue`), `sessionAdapter()`, `memoryAdapter()` and `setDefaultAdapter()` for tests. Large data (documents, history) belongs in IndexedDB: `registerDatabase({ name, label })` and `idbKeyValue()`.
- Cross-tab changes arrive through one `storage` listener (`watchKey`, handle `subscribe`).
- `exportRegistered()` and `wipeRegistered()` walk the registry; the shell Export all and Delete all dialogs use them, so a new key or database is covered with no further code.
- `<head>` first-paint script (`FIRST_PAINT_SCRIPT`) cannot import anything, so the theme key is stored as bare JSON and the script reads it directly (allow-listed in the check).
