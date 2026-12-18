# Review: @blue-design/i18n is built but nobody uses it

## Asked

Second monitor review (no code written by the reviewer). Alex: French and English at a minimum, easy to work with, best way to localize still to be found.

## Evidence

- No package or app imports `@blue-design/i18n` (grep outside `packages/i18n` finds nothing).
- Message tables are hand-rolled per package: `packages/shell/src/messages.ts` (157 lines), `packages/tokens/src/messages.ts` (60), plus `pick(...)` calls in commands and systems. Each uses its own shape, so a missing French key cannot be detected centrally.
- `feedback` and `data` render English literals (e.g. `placeholder="Search"`, `"Select a cell, type = for a formula"` in `data/src/SheetTable.tsx`) and never call `pick`/`useI18n`.
- Casing is inconsistent: `Demos.tsx` in feedback, `demos.tsx` elsewhere (pick one).
- `scripts/check.mjs` only validates `site/roadmap.json`; it checks nothing about code quality, i18n, meta or scrollbars.
- None of the first-review handoffs (`2026-12-17-1600-claude-review-*`) were started: new commits since were features (shell, meta, assistant, commands, feedback). Fix before the surface grows further.
## Plan

- [x] (ad0c6c3) Make `@blue-design/i18n` the only catalog system: every package declares `defineMessages`/`defineNested` catalogs registered with `registerCatalog`; `tokens/messages.ts`, `shell/messages.ts` and the `pick` tables are gone. Packages import `@blue-design/i18n/core`; `LanguageSwitcher` moved to `@blue-design/ui` so i18n sits at layer -1 (under tokens)
- [x] (ec28806, 6369b68) data, feedback, ui, shell, systems done; `charts` and `three` (31 literals) are in `scripts/check-i18n.baseline.json` and must be fixed next. Every user-facing string, placeholder, aria-label and title goes through `t()`; add a Biome/grep check that fails on JSX text literals and on `placeholder="..."`/`aria-label="..."` literals in packages
- [x] (6369b68) `packages/i18n/src/catalogs.test.ts`: for every registered catalog, fr and en have identical keys and identical placeholders (`placeholders()` exists already)
- [x] (6369b68) Missing-key behaviour: fall back to the other language and log once to the debug log
- [ ] (i18n part done in 6369b68: `scripts/check-i18n.mjs` runs in `npm run check`; og meta, scrollbars, file size, layer rules still open) Extend `scripts/check.mjs` into a real gate (i18n keys, og meta, themed scrollbars, file size, layer rules) and run it in CI
- [x] (6369b68) Standardise demo file naming across packages (the demos agent settled on `demos/componentDemos.tsx`)

## Done when

No package imports its own message table; i18n parity test and the literal-string check pass in CI.

## Progress

Done 2026-12-17 in worktree wt-i18n. Left: translate `charts` and `three` literals, then run `node scripts/check-i18n.mjs --update`; non-i18n gate checks above.
Retro: Perfect? no; Follow-up: charts and three literals, remaining gate checks.
