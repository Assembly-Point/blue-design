---
id: 2026-12-18-ship-merge-chess-board
kind: ship
app: chess
title: merge chess-board
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-20
created: 2026-12-18T01:58:42.416Z
claimed: 2026-12-18T01:59:15.353Z
heartbeat: 2026-12-18T02:03:43.056Z
deadline: 2026-12-18T02:19:15.353Z
pr: https://github.com/Assembly-Point/apds/pull/91
completed: 2026-12-18T02:06:39.799Z
---

PR https://github.com/Assembly-Point/apds/pull/91, branch agent/chess-board, worktree C:/Users/demersa/Documents/GitHub/apds-chess-board. Route /design/demo/chess-board, sections Starting position, Italian game after 3...Bc5, King and pawn ending. Visual proof in tmp/ (1280 and 390, light and dark).

## Log

- 02:03 CI green, merging PR 91
- 02:03 shots 1280/390 light+dark ok; checking CI and 404s
- 02:00 served 4801, shooting
- 01:59 tests, check, layers, biome, tsc green; building
- 01:59 fetched, inspecting worktree
## Retro

Merged PR 91 squash 834cd15 (CI green, 1m33s). Deploy for 834cd15 was cancelled, superseded by 45552eb which succeeded and is live (1280 live render verified). Visual proof: 1280 light/dark and 390 light/dark top boards rendered with pieces, coords, last-move highlight; 390 lower sections (Italian, ending) NOT visually verified (app shell inner scroll, --scroll-bottom did not reach them). Wasted time: serve on 4801 returned 404 for demo route until restarted; shot.mjs --scroll-bottom does not scroll inner containers. WISH: shot.mjs option to scroll an element into view (--scroll-to css) and to print failing 404 URLs. Pending 404 x12 on route not identified.
