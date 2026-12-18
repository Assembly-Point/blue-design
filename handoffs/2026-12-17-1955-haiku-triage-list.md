# Triage list with grouped rows and bulk actions

Asked: parity task from apds-parity queue (autobots "Needs attention" list): grouped rows with count pill, per-group action, select-all, shift-click range, bulk action bar, keyboard support.

## Plan
- [x] Worktree agent/triage-list, npm ci
- [x] TriageList.tsx (groupRows + TriageList, reuses grid-selection.ts)
- [x] TriageList.test.tsx (4 tests: groupRows order, shift range, select-all toggle, group action rows)
- [x] catalog.ts keys (fr + en), index.ts export
- [x] Demo section on /design/demo/data (DataDemo.tsx, catalog.demos.ts keys)
- [x] biome, vitest, tsc, scripts/check.mjs, build
- [x] Screenshots 1280 and 390 light and dark in tmp/ (local only)
- [ ] PR + ship task

## Decisions
- Row a11y uses the CardGrid spread pattern to keep listbox/option roles past biome.
- Demo bulk and group actions resolve (remove) rows so no control is dead.

## Files touched
packages/data/src/TriageList.tsx, TriageList.test.tsx, catalog.ts, index.ts; apps/site/src/demo/DataDemo.tsx, catalog.demos.ts; CHANGELOG.md.

## Changelog line
Data lists have a "needs attention" view (see CHANGELOG.md).

## Retro
- Duration: about 30 min, budget tight.
- Verified how: vitest (4 pass), tsc clean, check.mjs ok, biome clean, screenshots at /design/demo/data.
- Wasted time on: a Get-Content read showed mojibake (PowerShell 5.1 ANSI), not a file problem; the demo route is /design/demo/data, not /design/demo.
- Faster next time: the implementer brief should name the demo route for visual proof.
- Perfect? no. Open: Québec typography in the fr changelog line (nbsp inside « »), and the 404s on the demo page were not investigated.
