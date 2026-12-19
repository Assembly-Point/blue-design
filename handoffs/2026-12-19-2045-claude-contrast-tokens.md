# Semantic colour leftovers and axe contrast pass

## Asked
Alex (standing authorization, relayed 2026-12-19): tokens for the remaining hard-coded colours and the contrast fixes from the APDS audits, land on main, report in one line.

## Plan
- [x] Count what is left: packages/ui and builder tokens were already on main (141fc9b, bc91f2d); the "202" figure matches no audit doc
- [x] Semantic leftovers: --ap-stage token for the particle hero, automation category colours use --ap-info, --ap-warn, --ap-ok
- [x] Axe a11y run on the local build (279 passed, 77 failed, mostly non-contrast rules)
- [x] Colour-contrast scan over all routes, light and dark: status text (ok, warn, danger) darkened in light; builder chrome points at real --ap-* tokens; builder brand uses --ap-info; calendar outside-month days mute text instead of fading the cell
- [x] npm run check (346 test files, 2271 tests, bundle budget)
- [x] Merged origin/main: another session landed the same fixes first (68144973, 49e057f2). Code now equals main; this commit adds only this handoff

## Decisions
- Builder chrome: the fallbacks pointed at --ap-fg, --ap-panel, --ap-line, --ap-mute, --ap-acc, which do not exist, so light mode mixed a light page with dark text. Now fg, panel, line and mute use the real tokens. Accent is unchanged (still the blue fallback) to avoid a visual change in dark.
- Left on purpose: skins.css status values per skin (not in the default scan), particle presets, 3D palettes, brand swatches, share-card art.

## Files touched
- packages/tokens/src/tokens.css, apps/builder/src/styles.css, apps/site/src/Particles.tsx, packages/systems/src/automations/AutomationsUI.tsx, packages/data/src/Calendar.tsx

## Changelog line
None added: main already has the status and calendar contrast line (68144973).

## Retro
Verified how: axe suite on local build, contrast scan light and dark on all routes (0 violations at the end), npm run check green. Not run: per-skin contrast, phone-width visual check. Follow-up: skins.css status colours, builder accent contrast (white on blue fallback), builder dark-only palette in light mode.
