# Tokenize APDS colours and states

## Asked
Semantic tokens for the hard-coded colours, remaining contrast fixes, hover and press states (Alex, 2026-12-19).

## Plan
- [x] Builder chrome fallbacks collapsed into one `--ab-*` block (82 hex to 12, all in token definitions)
- [x] effects.css, spinners.css, brand.css, security.css, show-ids.css, SplashMark3D.css use named tokens
- [x] check-tokens.mjs now scans package and app CSS (custom property definitions allowed)
- [x] `--ap-press` token, used by Breadcrumbs, Wizard steps, Footer links
- [x] contrast tests: status colours, accent text, focus ring in both schemes
- [ ] Remaining hex in apps/site and apps/builder `.ts/.tsx` (tokens.ts is the designed page palette; site demos): see OPEN.md

## Decisions
Fixed-hue decoration (pearl, spinners, sign-in) keeps literal hex but only inside a token definition.

## Changelog line
Added.

## Retro
Verified by: check-tokens, tokens tests, npm run check. Perfect? no. Follow-up: skins.css contrast per skin, apps .tsx hex.
