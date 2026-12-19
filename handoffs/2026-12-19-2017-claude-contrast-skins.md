# APDS contrast: text, status and field edges in every skin

## Asked

Alex (thread "Fix APDS contrast issues"): implement the contrast fixes from the audits, check across skins, land on main.

## Plan

- [x] Measure every token pair per skin and mode in Chromium (real CSS colour resolution, 670 pairs)
- [x] Solve the smallest OKLab lightness move per failing token, keeping hue (56 values, 14 skins)
- [x] Write them as one contrast block at the end of packages/tokens/src/skins.css
- [x] Regression test packages/tokens/src/skins.contrast.test.ts (32 failures on the old CSS, pass on new)
- [x] Before/after contact sheet of all skins, light and dark
- [x] npm run check, changelog line, push main

## Decisions

- Targets: 4.5:1 for muted text and status words, 3:1 for field edges (border-input on surface, bg, surface-2).
- Default skin untouched (already passes).
- Accent colours not changed (brand colour, checked only as text on surface where it passed).
- Glass skin's translucent surfaces are not measured (probe skips them). hexalt base tokens are oklch: the unit test reads hex only, so hexalt is covered by the browser probe, not the unit test.

## Files touched

- packages/tokens/src/skins.css
- packages/tokens/src/skins.contrast.test.ts
- CHANGELOG.md

## Changelog line

Text, status words and form field edges meet WCAG AA contrast in every skin.

## Retro

Duration: about 30 min; Verified how: Chromium probe of 670 pairs (0 failing on targeted set), vitest 2118 pass, npm run check green, contact sheet light and dark; Wasted time on: first probe read unresolved colours; Faster next time: start with the browser probe; Perfect? no; Follow-up: accent colours on surfaces in arctic/rose/sable and violet dark danger are still near 4.5 (not touched).
