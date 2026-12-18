# Review: one storage layer instead of scattered localStorage

## Asked

Monitor review. Non-negotiable: offline-first, local/cloud/Drive saves, export and delete all data.

## Evidence

Direct `localStorage` in `commands/shortcuts.ts`, `commands/variants.ts`, `data/use-data-table.ts`, `i18n/locale.ts`, `tokens/firstPaint.ts`; versioned helpers live in `shell/storage.ts`; sync engine in `core/sync.ts`; save targets in `systems/save/*`. No single registry of keys, so "export all my data" and "delete all my data" cannot be complete.

## Plan

- [x] Move `loadVersioned/saveVersioned/removeKey` into `@blue-design/core` as `storage` with an adapter interface (localStorage, IndexedDB, memory for tests) (21d75e5, 44969be; shell re-exports)
- [x] Every key registered through `registerKey({ key, version, schema (Zod), migrate, exportable, label })`; no raw `localStorage` anywhere (add a Biome/lint rule or check script) (6ce274f, 133db7b, 65911bd, 44969be, 5c13d06: `scripts/check-storage.mjs` in `npm run check`)
- [x] Export-all and delete-all in `shell/data-ops.ts` iterate the registry, so new keys are covered automatically (44969be, test `data-ops.registry.test.ts`)
- [x] Handle quota errors, private mode, and cross-tab updates (`storage` event) in one place (21d75e5: `adapters.ts`, `events.ts`)
- [~] Use IndexedDB for anything large (documents, history); keep localStorage for small prefs only (registry and `idbKeyValue()` exist, builder database registered; nothing yet moved off localStorage: the offline sync copy `ap:<name>` and `ap:save:` documents still live there, tracked in OPEN)
## Done when

`grep -rn "localStorage\." packages apps` returns only the adapter; test proves export/delete cover a newly registered key.

## Decisions

- Keys keep their stored format (`format: 'json' | 'string'`) when other code reads them directly (theme for the first-paint script, locale, split sizes); the default `envelope` is `{v, data}`.
- Modules that take an injected store (tokens, shortcuts, feedback, adaptive, systems) keep doing so; their default is now `localAdapter()` and their keys are registered.
- `core` moved to layer -1 in `scripts/check-layers.mjs` (tokens and others now import it).
## Retro

- Verified: vitest (all but two builder tests that need `jsdom`, absent in the shared node_modules), biome on changed files, tsc (no new errors), site and builder build. Demo build fails on main: `apps/demo/src/SettingsRoute.tsx` imports a missing `./profileStore`.
- Perfect? no. Follow-up: move large data (sync copies, saved documents) to IndexedDB.
