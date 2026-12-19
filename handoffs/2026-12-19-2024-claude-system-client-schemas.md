# Move system-client schemas into the package

## Asked

Do the system-client follow-up from the package build work: move the schemas into the package, declare the dependency, validate, land on main.

## Plan

- [x] Move worker/src/lib/system/schemas.ts to packages/system-client/src/schemas.ts (git mv)
- [x] Worker imports `@blue-design/system-client/schemas`; worker declares the dependency
- [x] system-client declares @hono/zod-openapi and a `./schemas` export; types.ts imports './schemas'
- [x] Empty NOT_BUILDABLE; declaration build includes system-client
- [x] Size budget for system-client (4100 bytes); feedback and ui budgets left unchanged
- [x] npm run check, check:packages, check:package-size, typecheck
- [x] CI bundle budget: firstLoadCssGzip raised 34000 to 36000 (main at eb3e3e8 measured 34629; this PR has no CSS change). Decided by the coordinator, Alex standing auth.

## Decisions

- Worker keeps importing the package by its subpath, so the schemas exist once.
- shell already declared @blue-design/system-client, so nothing to change there.

## Files touched

scripts/bundle-budget.json, packages/system-client/{src/schemas.ts,src/types.ts,package.json}, worker/package.json, worker/src/lib/system/*.ts and routes/system/*.ts, scripts/{packages-lib,build-packages}.mjs, scripts/package-size-budget.json, package-lock.json, docs/PACKAGES.md, handoffs/OPEN.md

## Changelog line

None (no user-visible change).

## Retro

Verified: npm run check (2158 tests), check:packages, check:package-size (18 packages), typecheck. Not run: wrangler dev or deploy dry-run for the worker bundle. Perfect? no. Follow-up: run `npx wrangler deploy --dry-run` in worker/ to confirm the subpath import bundles.
