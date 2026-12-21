# Port the best of Chess into Blue Design

## Asked

Alex: audit the Chess repo's UI/UX layer (tokens, primitives, layout, data display, interactions), port only what is missing from or clearly better than Blue Design into a branch `port/chess`, open a PR, do not migrate Chess. Gap table, skipped list, parity checklist and open decisions go in the PR description.

## Plan

- [x] Read Blue Design architecture (packages, i18n catalogs, gallery docs, tests, checks)
- [x] Audit Chess src/ (vanilla TS DOM, 124 files in src/ui, one 72 KB style.css, 5 themes in src/ui/theme.css)
- [x] Tokens: automatic large-screen scale (viewportScale)
- [x] Primitives: keyboard and gamepad navigation input (navInput, useNavInput)
- [x] Complex pattern: QuadEditor (perspective corner picker with keyboard nudging) and its projective model
- [x] Chess app skin (tokens)
- [x] Gallery docs, changelog
- [ ] PR description

## Decisions

- Chess is vanilla DOM; Blue Design is React + Tailwind. Nothing is copied as code: each port is a clean React reimplementation of the idea, in Blue Design's file layout (pure `*-model.ts` plus component plus test).
- Most Chess UI is already covered or beaten (Tooltip warm delay, SplitPane, column resize, NodeEditor, seasons, error report with last actions, Wizard, Spinner, palette, fuzzy search). Listed as skipped in the PR.
- One app skin `chess` (from Chess's classic theme, light and dark), following the existing folding/hexalt app skins so Chess can switch later with identity in tokens only. Light ok and warn were darkened to pass the AA test. The other four Chess themes (nodes, engine, studio, glass) are not ported: Alex decides (PR decision list).
- Chess `compact` and `coarse` viewport classes are not ported: `@media (pointer: coarse)` and Tailwind breakpoints already do it.
- WASD is not a default navigation key (it would eat typing); it is opt-in.

## Files touched

- packages/tokens/src/viewportScale.ts, viewportScale.test.ts, tokens.css, index.ts
- packages/tokens/src/skins.css, theme.ts, ThemePicker.tsx, catalog.ts, theme-prefs.test.ts (chess skin)
- packages/ui/src/navInput.ts, useNavInput.ts (+ tests), quad-model.ts, QuadEditor.tsx (+ tests), catalog.ts, index.ts
- apps/site/src/gallery/docs.navigation.tsx (QuadEditor doc and demo)
- CHANGELOG.md

## Changelog line

Three lines under 2026-12-21 in CHANGELOG.md (QuadEditor, chess skin, large-screen scale, navigation input), each with fr.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: see PR "Open decisions"
