# Tokenize hard-coded colours in packages/ui

## Asked

Alex (via the project coordinator, 2026-12-19): APDS round 2. Replace the hard-coded colours with semantic tokens, using the audits in docs/apds-swarm. Validate, land on main, report in one line.

## Plan

- [x] Count the literals per package and pick the component scope (packages/ui/src, non-test)
- [x] Move base inks (white, black, pearl palette, spinner palette) into packages/tokens/src/tokens.css
- [x] Rewrite effects.css, spinners.css, skeleton.css, theme.css, SplashScreen.css, SplashMark3D.css to use tokens and color-mix() for alpha
- [x] Verify computed styles before and after in light and dark (tmp/cmp, not committed): 220 values, only the serialisation differs
- [x] npm run check (320 files, 2018 tests)
- [ ] Commit, merge to main, watch Deploy

## Decisions

- Scope: packages/ui/src only, the audit's first item. apps/site (177 hex), apps/builder (139) and packages/three (about 72) are still open.
- Left on purpose: particle presets (weather, occasions, classic: content palettes), canvas paint in particleEngine.ts and Outline.tsx, the card logo paint in SplashMark3D (#5b6876 and the TSX fills, allowed by check-tokens), the ColorPicker hue ramp (the picked colour is the content), and the generated hsl() hue in spinners.css.
- Alpha: color-mix(in srgb, token N%, transparent), not new alpha tokens. One base ink per hue, so a skin can retune the family in one place.
- Tokens sit in tokens.css, not effects.css, because spinners and skeleton load without effects.

## Files touched

- packages/tokens/src/tokens.css
- packages/ui/src/effects.css, spinners.css, skeleton.css, theme.css, SplashScreen.css, SplashMark3D.css

## Changelog line

No product change: colours render the same. No changelog line.

## Retro

Duration: about 20 min; Verified how: computed-style diff in headless Chromium (old HEAD CSS vs working tree, light and dark) and npm run check; Wasted time on: the first edit batch had indentation misses; Faster next time: compare computed styles first, not after; Perfect? no; Follow-up: apps/site, apps/builder and packages/three colours. The 202 figure in the coordinator's note does not appear in any audit doc on main or the swarm branches; packages/ui had about 200 raw hits, most of them particle presets and canvas paint.
