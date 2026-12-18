---
id: 2026-12-18-implement-move-list-and-taken-pieces-panel
kind: implement
app: chess
title: Move list and taken-pieces panel
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-64
created: 2026-12-18T00:10:27.631Z
claimed: 2026-12-18T03:16:54.745Z
heartbeat: 2026-12-18T03:24:23.250Z
deadline: 2026-12-18T03:46:54.745Z
pr: https://github.com/Assembly-Point/apds/pull/138
completed: 2026-12-18T03:25:02.562Z
---

# Move list and taken-pieces panel

Reference: Chess XP Game tab shows "Black took" and "White took" rows, plus a MOVES list with a status line ("White to move. Play on the table, or click a piece on the board."). Screenshot: tmp\parity\2026-12-17-scout-chess-vs-apds\ref-tab-More.png.

APDS: no equivalent. Use the APDS list and card components from `packages/ui`.

Do (ONE capability: a presentational panel fed by props):
1. New `packages/ui/src/MoveList.tsx` taking `moves` (SAN strings), `tookBy` lists for each side, and `status` text. Show "Nothing yet" empty copy for each empty list, and a numbered move pair layout.
2. Test `packages/ui/src/MoveList.test.tsx`: given 3 moves, the rendered pairs are 1-2 and 2 with the last move present; empty props render the empty text. Assert outcomes, not copy.
3. Labels in fr and en through the Ui i18n keys, Québec French with non-breaking spaces before `:`.

Acceptance: vitest passes; `npx biome check --write` clean; screenshot at 390 wide and dark mode in tmp/.
Reference read-only: C:\Users\demersa\Documents\GitHub\Chess\src\ui\ and src\chess\.

## Log

- 03:24 proof shots taken and viewed; committing
## Retro

Built MoveList (presentational, tookBy/status props) and reused the chess demo page. Proof: 1280 light/dark, 390 dark scrolled to the panel; 390 light first attempt did not scroll (not re-verified after retry). Would do differently: shot.mjs --eval scroll is unreliable in light mode; add a --scroll-to css flag. Took rows show 'Nothing yet' inline next to the label, looks cramped; a follow-up could stack them. WISH: shot.mjs --scroll-to <css>; a one-line 'demo route' helper in taskq templates. Used port 5333 after 5311 turned out to be another process.
