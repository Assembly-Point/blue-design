# Build and version the APDS packages

## Asked

Make the packages buildable and versioned, replace the "*" pins, add a bundle size check (Right swarm audits agent-02 F1/F8, agent-09).

## Plan

- [x] One version (root package.json), `^x.y.z` internal ranges, real peer ranges (scripts/version-packages.mjs, check-packages.mjs in `npm run check`)
- [x] `npm run build:packages`: ESM + .d.ts + assets + dist/package.json per package
- [x] Per-package gzip budget (scripts/package-size-budget.json), CI step after the site bundle check
- [x] Right: submodule guard (separate commit in Right)

## Decisions

- Source manifests stay private and point at src, so the submodule and workspaces resolve as before; release is `npm pack packages/<name>/dist`.
- system-client is skipped: it imports worker/ schemas (see NOT_BUILDABLE).

## Files touched

scripts/{packages-lib,version-packages,check-packages,build-packages,check-package-size}.mjs, package-size-budget.json, all packages/*/package.json, biome.json, ci.yml, docs/PACKAGES.md

## Changelog line

None (no user-visible change).

## Retro

Verified: build, size check, check.mjs, lint, typecheck, scripts tests. Not run: full vitest, a consumer app against dist. Perfect? no. Follow-up: move system-client schemas into a package; shell imports system-client without declaring it.
