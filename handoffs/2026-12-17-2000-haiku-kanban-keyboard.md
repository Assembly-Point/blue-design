# Kanban keyboard move and card context menu

Asked: parity task kanban-keyboard (Blue List gap): arrow-key move, right-click menu (move to column, move to top, delete with confirm), shown on /demo/data.

Plan
- [x] moveByKey in board-model.ts, test in board-model.test.ts
- [x] Kanban.tsx: key move with focus kept, ContextMenu, delete Dialog
- [x] catalog fr/en keys, @blue-design/commands dependency in packages/data
- [x] Kanban section on /demo/data (no new route needed)
- [x] tsc, biome, check.mjs, build, screenshots 1280 and 390 light and dark
- [ ] PR, ship task

Decisions
- Reused FloatingMenu and useContextMenu from @blue-design/commands, not a fork.
- Phone (390) lanes scroll sideways; the tabs layout is task kanban-phone-layout, not this one.
- Right-click menu and keyboard move were not screenshotted in action (time budget).

Files touched
- packages/data/src/{Kanban.tsx,board-model.ts,board-model.test.ts,catalog.ts,index.ts}, packages/data/package.json, package-lock.json
- apps/site/src/demo/{DataDemo.tsx,catalog.demos.ts}, CHANGELOG.md

Changelog line: added at the top of CHANGELOG.md.

Retro
- Duration: about 35 min.
- Verified how: vitest board-model (5 pass), tsc full (exit 0), biome, scripts/check.mjs, build, shot.mjs screenshots.
- Wasted time on: finding the page that renders Kanban variants (none; variants.ts is not used by any page).
- Faster next time: a note in the comparison file of which page shows each component.
- Perfect? no. Follow-up: menu and keyboard interaction not visually proven.
