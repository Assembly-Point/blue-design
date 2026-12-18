---
id: 2026-12-17-implement-photo-grid-cards-thumbnails-multi-select
kind: implement
app: phototech-live
title: Photo grid cards: thumbnails, multi-select
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-14
created: 2026-12-17T23:58:28.566Z
claimed: 2026-12-18T00:03:52.319Z
heartbeat: 2026-12-18T00:10:59.281Z
deadline: 2026-12-18T00:33:52.319Z
pr: https://github.com/Assembly-Point/apds/pull/57
completed: 2026-12-18T00:12:39.512Z
---

# Photo grid cards (thumbnails, multi-select, status dot)
Reference: `ref-galerie.png` (phototech Galerie), `app.js` grid code. Blue Design: `packages/data/src/CardGrid.tsx` (80 lines).
Goal: CardGrid shows an image thumbnail, title, caption line, duration or count badge, status dot, and supports multi-select (click, Ctrl/Shift click, Ctrl+A) with a selection count.
Files: packages/data/src/CardGrid.tsx, a new packages/data/src/card-selection.ts (pure model), tests next to them.
Acceptance: unit test for select, range select and toggle returns the right ids (no DOM); demo page /design/demo/data shows the grid with thumbnails; screenshot at 390 px and 1280 px in tmp/.
Do not touch other packages. Biome check on changed files.

## Log

- 00:10 badge was unstyled: tailwind @source lacked packages/data; added, rebuilding
- 00:09 dup section removed, re-shot 4 PNGs
- 00:08 screenshots taken, reviewing
- 00:06 CardGrid media/badge/status + demo section done; biome clean; running tsc
- 00:05 read CardGrid; grid-selection.ts already exists (reuse, no card-selection.ts); adding media/badge/status props
- 00:04 worktree made, npm ci running
## Retro

Would check @source coverage for a new package before styling; a half-applied edit duplicated a demo block, so grep for duplicates after a failed edit. WISH: a check that every package with .tsx is in styles.css @source.
