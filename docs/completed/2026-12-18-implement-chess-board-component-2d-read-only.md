---
id: 2026-12-18-implement-chess-board-component-2d-read-only
kind: implement
app: chess
title: Chess board component (2D, read-only)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-44
created: 2026-12-18T00:10:27.481Z
claimed: 2026-12-18T01:48:49.746Z
heartbeat: 2026-12-18T01:58:16.517Z
deadline: 2026-12-18T02:18:49.746Z
pr: https://github.com/Assembly-Point/apds/pull/91
completed: 2026-12-18T01:58:45.144Z
---

# Chess board component (2D, with clocks and last move)

Reference: Chess XP Game tab: a square board with pieces, a glow, player cards with clocks (10:00, active player in green), last-move highlight, and a player label under the board. Screenshot: tmp\parity\2026-12-17-scout-chess-vs-apds\ref-tab-More.png.

APDS has no board or chess component. Build the data model first, UI second.

Do (ONE capability: a read-only board renderer, no moves yet):
1. New `packages/ui/src/ChessBoard.tsx` taking a FEN string and an optional last move (from, to). Render 64 squares with the APDS tokens (light and dark squares from `packages/tokens`), pieces as Unicode or SVG, and the last move highlighted.
2. Unit test `packages/ui/src/ChessBoard.test.tsx`: FEN "startpos" puts 32 pieces on the right squares; the last-move squares get the highlight attribute. No DOM snapshots of copy.
3. Export from `packages/ui/src/index.ts` and add a catalog entry in `packages/ui/src/catalog.ts` with the EN and FR labels.

Acceptance: vitest for the new test passes; `npx biome check --write` clean; a screenshot of the new entry at 390 wide and in dark mode under tmp/.
Reference read-only: C:\Users\demersa\Documents\GitHub\Chess\src\chess\ and the board view under src\ui\.
Out of scope: moves by click, clocks, 3D.

## Log

- 01:58 committed b2d44ba; rebasing on origin/main, then push + PR
- 01:56 fixed board grid rows; rebuilding + reshoot
- 01:54 check.mjs, layers, tsc, biome green; building
- 01:53 tests pass 22/22; demo route /demo/chess-board added; running biome/tsc
- 01:52 ChessBoard, chessFen, catalog, tokens written; next tests + index
- 01:49 worktree created, npm ci running
## Retro

Would start with a minmax row grid for the board (flex-1 rows cropped it on first build) and check contrast of white pieces before the first screenshot. Not zoom-checked the last-move ring; it is subtle at downscale. WISH: a shot.mjs flag to crop a region (--clip css) so small details can be checked at full resolution.
