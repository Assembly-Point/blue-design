# Build APDS form input components

## Asked

Round 2 of APDS (thread "Build APDS form input components", project Autobots): build the radio group, select, file input and range/textarea gaps listed in the audits (docs/swarm/APDS_SWARM_REPORT.md: "No Select / Radio / Tooltip / Popover", raw `<select>` at about 20 sites). Tests, docs and accessibility. Land on `main` under the standing authorization.

## Plan

- [x] Read AGENTS.md, CLAUDE.md, handoffs, audits; branch is in sync with origin/main
- [x] npm ci
- [x] RadioGroup (native radios in a fieldset, tests)
- [x] Select (native select, chevron, error and description, tests)
- [x] FileInput (native file input with a visible button and chosen names, i18n, tests)
- [x] Export from packages/ui/src/index.ts, catalog keys (fr and en)
- [x] Changelog line
- [x] npm run check (1,316 files lint, typecheck, 2,029 tests, all checks)
- [ ] PR to main, merge when green, report one line

## Decisions

- Native controls (radio, select, file input) so the keyboard, screen readers and form submission come from the browser. No custom listbox, so no focus-management bugs.
- Textarea and Slider (range) already exist in packages/ui. They are not rewritten here; their audit gaps stay in the follow-ups.
- Visible text in FileInput goes through the ui catalog (`useUiT`), never hardcoded.
- Docs are the header comment of each component, the repo's convention. No separate docs page.
- A disabled radio also guards its own onChange, so no browser or test quirk can report a choice.

## Files touched

- packages/ui/src/RadioGroup.tsx, RadioGroup.test.tsx (new)
- packages/ui/src/Select.tsx, Select.test.tsx (new)
- packages/ui/src/FileInput.tsx, FileInput.test.tsx (new)
- packages/ui/src/catalog.ts (three FileInput keys, fr and en)
- packages/ui/src/index.ts (exports)
- CHANGELOG.md
- handoffs/2026-12-19-1620-claude-form-inputs.md

## Changelog line

Forms: three new controls, a radio group for one choice out of a few, a select for longer lists and a file picker, each with its label, description and error line, and keyboard and screen reader support from the browser.
  fr: Formulaires : trois nouveaux contrôles, un groupe de boutons radio pour un choix parmi quelques options, une liste déroulante pour les listes plus longues et un sélecteur de fichiers, chacun avec son étiquette, sa description et son message d’erreur, et une prise en charge du clavier et des lecteurs d’écran.

## Retro

Duration: about 25 min; Verified how: 11 new unit tests pass, npm run check green (lint, typecheck, full suite); Not verified: no browser look at light or dark, phone or desktop widths. Wasted time on: first typecheck missed the English catalog table. Faster next time: check both catalog tables before adding keys. Perfect? no; Follow-up: look at the three controls in the demo page at 390 px and 1280 px, light and dark; migrate raw `<select>` call sites (about 20) to Select; Tooltip and Popover are still missing.
