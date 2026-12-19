# Build every APDS package: move the system schemas into a package

## Asked

Alex's standing authorization (relay, 2026-12-19): set up the build and versioning of the APDS packages, no public publish, validate with `npm run check`, land on `main`.

## Plan

- [x] Check what landed: bdcca57 (build + one version + size budget) and the pkg-verify fix are on main
- [x] Close the open gap: system-client was skipped by the build because it imported `worker/src/lib/system/schemas`
- [x] New package `@blue-design/system-schemas` (layer -2) holds those Zod schemas; the Worker and system-client import it by name
- [x] `NOT_BUILDABLE` is empty; size budgets for system-client and system-schemas; docs/PACKAGES.md, PUBLISHING.md, ARCHITECTURE.md updated
- [x] `npm run build:packages` (19 built), `check:package-size`, `npm run check` (exit 0, 2237 tests)

## Decisions

- A separate package, not `core/schemas`: the schemas need `@hono/zod-openapi`, which core and its browser users should not carry.
- system-client declares `@hono/zod-openapi` because its emitted `.d.ts` imports `z` from it (type only, no bundle cost).
- Nothing published; manifests stay `private`.

## Files touched

packages/system-schemas/*, packages/system-client/{package.json,src/types.ts}, worker/package.json, worker/src/routes/system/*.ts, worker/src/lib/system/status.ts, scripts/{packages-lib,build-packages,check-layers}.mjs, scripts/package-size-budget.json, docs/{PACKAGES,PUBLISHING,ARCHITECTURE}.md, package-lock.json

## Changelog line

None (no user-visible change).

## Retro

Duration: about 15 min (plus a wait for a free cloud session). Verified how: build:packages, check:package-size, npm run check, worker typecheck; esbuild resolves the new import from worker/src/index.ts. Not run: wrangler dry-run (needs the site build). Perfect? yes.
