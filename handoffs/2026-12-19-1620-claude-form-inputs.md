# Build APDS form input components

## Asked

Round 2 of APDS (thread "Build APDS form input components", project Autobots): build the radio group, select, file input and range/textarea gaps listed in the audits (docs/swarm/APDS_SWARM_REPORT.md: "No Select / Radio / Tooltip / Popover", raw `<select>` at about 20 sites). Tests, docs and accessibility. Land on `main` under the standing authorization.

## Plan

- [x] Read AGENTS.md, CLAUDE.md, handoffs, audits; branch is in sync with origin/main
- [x] npm ci
- [x] RadioGroup and Select: already on main from #266 (another session); my duplicates dropped in the merge
- [x] FileInput (native file input with a visible button and chosen names, i18n, tests)
- [x] Export from packages/ui/src/index.ts, catalog keys (fr and en)
- [x] Changelog line
- [x] npm run check (1,316 files lint, typecheck, 2,029 tests, all checks)
- [ ] PR to main, merge when green, report one line

## Decisions

- Merge of origin/main: RadioGroup and Select had landed on main in #266 (eb3e3e8), so the add/add conflict was resolved by keeping main's versions and deleting my duplicates. Only FileInput is new here.
- Native controls (file input) so the keyboard, screen readers and form submission come from the browser. No custom listbox, so no focus-management bugs.
- Textarea and Slider (range) already exist in packages/ui. They are not rewritten here; their audit gaps stay in the follow-ups.
- Visible text in FileInput goes through the ui catalog (`useUiT`), never hardcoded.
- Docs are the header comment of each component, the repo's convention. No separate docs page.
- A disabled radio also guards its own onChange, so no browser or test quirk can report a choice.

## Files touched

- packages/ui/src/FileInput.tsx, FileInput.test.tsx (new)
- packages/ui/src/catalog.ts (three FileInput keys, fr and en)
- packages/ui/src/index.ts (FileInput export)
- CHANGELOG.md
- handoffs/2026-12-19-1620-claude-form-inputs.md

## Changelog line

Forms: a new file picker, with its label, description and error line, and the names of the chosen files read out to screen readers.
  fr: Formulaires : nouveau sélecteur de fichiers, avec son étiquette, sa description et son message d’erreur, et les noms des fichiers choisis sont annoncés aux lecteurs d’écran.

## Retro

Duration: about 35 min; Verified how: FileInput tests pass, npm run check green after merging main (1,350 files, 2,198 tests); Not verified: no browser look at light or dark, phone or desktop widths. Wasted time on: built RadioGroup and Select before checking main, which already had them from #266; first typecheck missed the English catalog table. Faster next time: fetch main and grep for the component name before building it. Perfect? no; Follow-up: look at FileInput in the demo at 390 px and 1280 px, light and dark; migrate raw `<select>` call sites to Select.
