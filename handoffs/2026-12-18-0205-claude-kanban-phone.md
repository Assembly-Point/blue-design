# Kanban phone layout (snap lanes, tab strip, card menu)

Asked: parity task kanban-phone (Blue Design Kanban at 390 px like Blue List). Worktree agent/kanban-phone, agent impl-48.

## Plan
- [x] nearestLane helper + test (board-model.ts)
- [x] lanes variant: under 640 px snap-x lanes at 85 vw, tab strip (icon, title, count), scroll sync
- [x] card menu button (phone only) opens move-to-lane menu; arrow buttons 44 px
- [x] fr/en key Data.Kanban.Card.Menu.Label; DataDemo lanes get icons
- [x] proof PNGs in tmp/ (390 light and dark menu, 1280 light and dark)

## Decisions
- Wide layout unchanged: tab strip is `hidden max-sm:flex`, menu button `hidden max-sm:block`.
- IconButton gained an optional className and passes the click event through.

## Files touched
packages/data/src/Kanban.tsx, table-parts.tsx, board-model.ts, board-model.test.ts, demos/componentDemos.tsx, catalog.ts, apps/site/src/demo/DataDemo.tsx, CHANGELOG.md

## Changelog line
Yes (top of CHANGELOG.md).

## Retro
- Duration: about 30 min. Verified how: vitest board-model, tsc, biome, check-layers, build, 390/1280 shots light and dark, menu click via --eval.
- Wasted time on: shot.mjs --eval runs before the lazy Kanban renders; `--click-text "Kanban"` first fixed it. Port -l was ignored by serve on 5190 (another process holds it).
- Faster next time: a shot flag that waits for a selector before --eval.
- Perfect? no. Follow-up: 390 proof is in tmp/ only; the phone snap was not tested with a real touch device.
