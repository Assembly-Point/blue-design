# French leftovers: Speed slider and picking sync error

## Asked
Task french-leftovers (impl-90): English text on French pages. 'Speed' in TimescaleControl (mouse page) and 'Server answered 404' on /design/app/picking.

## Plan
- [x] Worktree agent/fr-leftovers, npm ci
- [x] Picking error: SyncDemo maps core messages to catalog keys (Demo.Picking.Error.Server / .Network)
- [x] TimescaleControl label from tokens catalog (Tokens.Timescale.Label: Vitesse / Speed)
- [x] check, layers, i18n, biome, tsc, vitest, build, fr shots 1280 + 390 light/dark
- [ ] Rescan 10 other app routes with --lang fr (not done in this task, see Follow-up)

## Decisions
- core does not import i18n (layer -2 under i18n -1), so the English message stays in core and the UI translates the two known messages.
- Outcome test for catalog parity not added: defineMessages already enforces fr/en keys at type level, and the mapping is inline in SyncDemo.

## Files touched
- apps/site/src/demo/SyncDemo.tsx
- apps/site/src/demo/catalog.field.ts
- packages/tokens/src/TimescaleControl.tsx
- packages/tokens/src/catalog.ts
- CHANGELOG.md

## Changelog line
Picking list sync errors and the speed slider read in French on French pages.

## Retro
- Duration: about 25 min
- Verified how: check, check-layers, check-i18n, tsc, vitest (143 tests), build, shot.mjs --lang fr at 1280 and 390, light and dark, looked at each PNG.
- Wasted time on: npm ci log written outside the worktree at first (cleaned up); the tokenade scratchpad path did not exist.
- Faster next time: write logs under the worktree tmp/ from the start.
- Perfect? no. The 404 text is shown only after a failed request, so the shot shows the fixed text from the page's own error state.
- Follow-up: rescan of 10 other farm routes with --lang fr.
