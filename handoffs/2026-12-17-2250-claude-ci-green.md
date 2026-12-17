# Make CI and Deploy green again

Asked: Alex (via the project thread): make CI work; fix the account-erase typecheck error and any coverage failures in small PRs; confirm CI and Deploy go green.

## Plan

- [x] Fix worker/src/lib/system/account-erase.ts typecheck (TS18048, `sessions` possibly undefined)
- [x] Cover the under-tested i18n nested trees and core item transport (coverage floors)
- [x] Biome on touched files
- [ ] PR merged, CI and Deploy green on main

## Decisions

- One branch and PR (claude/project-thread-hhn9ky, the session's assigned branch) with two commits, not two branches.
- Coverage floors were not lowered; tests were added instead.
- Deploy-gate slimming is out of this change.

## Files touched

- worker/src/lib/system/account-erase.ts
- packages/i18n/src/nested.test.ts (new)
- packages/core/src/items.test.ts, items.predict.test.ts (new), schemas.test.ts (new)

## Changelog line

None: no product-visible change.

## Retro

- Verified how: tsc on root and worker, npm run coverage (all 749 tests pass, thresholds met), biome check on touched files.
- Wasted time on: none significant.
- Perfect? no. Deploy still runs the full suite; see the slimming follow-up.
