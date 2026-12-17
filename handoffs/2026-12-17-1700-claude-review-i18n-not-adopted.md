# Review: @apds/i18n is built but nobody uses it

## Asked

Second monitor review (no code written by the reviewer). Alex: French and English at a minimum, easy to work with, best way to localize still to be found.

## Evidence

- No package or app imports `@apds/i18n` (grep outside `packages/i18n` finds nothing).
- Message tables are hand-rolled per package: `packages/shell/src/messages.ts` (157 lines), `packages/tokens/src/messages.ts` (60), plus `pick(...)` calls in commands and systems. Each uses its own shape, so a missing French key cannot be detected centrally.
- `feedback` and `data` render English literals (e.g. `placeholder="Search"`, `"Select a cell, type = for a formula"` in `data/src/SheetTable.tsx`) and never call `pick`/`useI18n`.
- Casing is inconsistent: `Demos.tsx` in feedback, `demos.tsx` elsewhere (pick one).
- `scripts/check.mjs` only validates `site/roadmap.json`; it checks nothing about code quality, i18n, meta or scrollbars.
- None of the first-review handoffs (`2026-12-17-1600-claude-review-*`) were started: new commits since were features (shell, meta, assistant, commands, feedback). Fix before the surface grows further.
## Plan

- [ ] Make `@apds/i18n` the only catalog system: each package exports a typed `messages` object (fr + en) registered with i18n; delete `tokens/messages.ts` and `shell/messages.ts` tables and `pick`
- [ ] Every user-facing string, placeholder, aria-label and title goes through `t()`; add a Biome/grep check that fails on JSX text literals and on `placeholder="..."`/`aria-label="..."` literals in packages
- [ ] Test: for every registered catalog, fr and en have identical keys and identical placeholders (`placeholders()` exists already)
- [ ] Missing-key behaviour: fall back to the other language and log once to the debug log
- [ ] Extend `scripts/check.mjs` into a real gate (i18n keys, og meta, themed scrollbars, file size, layer rules) and run it in CI
- [ ] Standardise demo file naming (`demos.tsx`) across packages
## Done when

No package imports its own message table; i18n parity test and the literal-string check pass in CI.
