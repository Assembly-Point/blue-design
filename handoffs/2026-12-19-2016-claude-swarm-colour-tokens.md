# APDS swarm: colour tokens for the pearl, ripple and spinner palettes

## Asked

Alex (2026-12-19, standing authorization): replace hard-coded colours with semantic tokens and apply the contrast fixes, validate with `npm run check`, land on main.

## Plan

- [x] Count hard-coded hex outside token files (baseline: about 955 literals in packages, apps and site, non-test, incl. skin files and demos)
- [x] Move the pearl stops, pearl tints and glows in packages/ui/src/effects.css to --ap-effect-*, --ap-pearl-* tokens in packages/tokens/src/tokens.css
- [x] Move the spinner tones in packages/ui/src/spinners.css to --ap-spin-* tokens
- [x] npm run check passes (lint, typecheck, 2018 tests, check.mjs)
- [ ] Builder styles (apps/builder/src/styles.css, 84 literals), SplashMark3D, skin files: not done in this PR
- [ ] Contrast audit in a browser (axe per skin): not run

## Decisions

- Token values are the old literals exactly, so the look does not change. No screenshot was needed for that reason.
- Skins are not changed. The 955 count does not match the 202 figure in the coordinator's brief; this PR does not claim to reach any number.

## Files touched

- packages/tokens/src/tokens.css
- packages/ui/src/effects.css
- packages/ui/src/spinners.css

## Changelog line

None: no visible change.

## Retro

Duration: about 30 min; Verified how: npm run check (biome, tsc, vitest 320 files, check.mjs); token values compared by reading; Wasted time on: confusion over the 202 figure; Faster next time: agree the count script first; Perfect? no; Follow-up: builder styles.css (84 literals), contrast audit per skin in Chromium, skin files.
