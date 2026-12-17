# Review: one storage layer instead of scattered localStorage

## Asked

Monitor review. Non-negotiable: offline-first, local/cloud/Drive saves, export and delete all data.

## Evidence

Direct `localStorage` in `commands/shortcuts.ts`, `commands/variants.ts`, `data/use-data-table.ts`, `i18n/locale.ts`, `tokens/firstPaint.ts`; versioned helpers live in `shell/storage.ts`; sync engine in `core/sync.ts`; save targets in `systems/save/*`. No single registry of keys, so "export all my data" and "delete all my data" cannot be complete.

## Plan

- [ ] Move `loadVersioned/saveVersioned/removeKey` into `@apds/core` as `storage` with an adapter interface (localStorage, IndexedDB, memory for tests)
- [ ] Every key registered through `registerKey({ key, version, schema (Zod), migrate, exportable, label })`; no raw `localStorage` anywhere (add a Biome/lint rule or check script)
- [ ] Export-all and delete-all in `shell/data-ops.ts` iterate the registry, so new keys are covered automatically
- [ ] Handle quota errors, private mode, and cross-tab updates (`storage` event) in one place
- [ ] Use IndexedDB for anything large (documents, history); keep localStorage for small prefs only
## Done when

`grep -rn "localStorage\." packages apps` returns only the adapter; test proves export/delete cover a newly registered key.
