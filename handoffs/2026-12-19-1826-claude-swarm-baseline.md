# Swarm baseline: lint and typecheck gate

## Asked
Alex (Cards project thread "Run APDS design system swarm"): run the APDS improvement mission, starting with
locating APDS, establishing a baseline and making the first safe, validated improvement. Repo: Assembly-Point/apds.

## Plan
- [x] Locate APDS (Assembly-Point/apds, attached to session; local clone used for baseline)
- [x] Baseline: npm ci, `biome check`, `npm run typecheck`, `vitest run`
- [x] Fix the 3 biome findings (2 unused imports, 1 string concatenation)
- [x] Verify: biome on the changed files, typecheck, related tests (311 pass)
- [ ] Open PR, merge when CI is green

## Baseline (main at d1ca2d0)
- `npx biome check .`: 1286 files, 2 warnings, 1 info (all three fixed here).
- `npm run typecheck` (both tsconfigs): passes.
- `npx vitest run`: 307 files, 1946 tests, all pass (38 s).
- Not run here: Playwright e2e, the a11y suite (needs `wrangler dev`), the site build.

## Decisions
- First PR is deliberately small: lint hygiene only, to establish a green gate before larger work.
- The full mission (10 agents, component parity matrix, migration ledger) is not started here; it needs
  its own handoffs per workstream. Tracked in handoffs/OPEN.md.

## Files touched
- apps/site/src/About.tsx (removed unused `cn` and `Download` imports)
- packages/data/src/gantt-live.test.ts (template literal instead of string concatenation)
- handoffs/2026-12-19-1826-claude-swarm-baseline.md (this file)

## Changelog line
None: no user-visible change.

## Retro
- Duration: about 10 minutes of work after the clone.
- Verified how: biome, tsc (both configs), vitest on the two touched areas.
- Perfect? no. Could not run the e2e and the visual checks, so no screenshots were taken.
- Follow-up: run `npx playwright test` against a `wrangler dev` build and record the result.
