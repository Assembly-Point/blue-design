# Fix APDS package build and versioning

## Asked

Fix the build and versioning of the APDS packages per the audit backlog. Do not publish to npm. Land on `main` as Alex authorised (via PR merge, since the repo CLAUDE.md forbids direct pushes to `main`).

## Plan

- [x] Read AGENTS.md, CLAUDE.md, docs/PUBLISHING.md, docs/PACKAGES.md
- [x] Run check:packages, build:packages, check:package-size (all pass at baseline)
- [x] Smoke-scan built dist: three packages import modules they never declare
- [x] Declare missing deps (charts: lucide-react; systems: zod; three: @blue-design/adaptive)
- [x] Add scripts/check-package-imports.mjs and wire it into scripts/check.mjs
- [x] npm run check green locally
- [ ] Commit, push branch, open PR, merge when CI green

## Decisions

- Version contract (shared 0.2.0, no "*") was already correct; no version bump.
- The undeclared-import check strips comments first (doc comments mention `from 'image/*'` and similar).
- Smoke-importing dist files directly is not a valid test: bare imports resolve to the workspace source, so the static scan is the check.

## Files touched

- packages/charts/package.json, packages/systems/package.json, packages/three/package.json
- scripts/check-package-imports.mjs (new), scripts/check.mjs

## Changelog line

None: no product-visible change.

## Retro

- Duration: about 25 min
- Verified how: npm ci, check:packages, build:packages, check:package-size, the dist import scan, full npm run check (exit 0)
- Wasted time on: first smoke import gave misleading "cannot find module" errors from workspace resolution
- Faster next time: start from the static dist scan
- Perfect? no
- Follow-up: CI runs on a self-hosted Windows runner; that run was not observed from here.
