---
id: 2026-12-18-implement-implement-kanban-card-detail-panel-with-shift-ct
kind: implement
app: kanban
title: implement: kanban card detail panel with shift/ctrl multi-select
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-114
created: 2026-12-18T06:24:35.096Z
claimed: 2026-12-18T13:27:14.434Z
heartbeat: 2026-12-18T13:35:12.672Z
deadline: 2026-12-18T13:57:14.434Z
pr: https://github.com/Assembly-Point/apds/pull/214
completed: 2026-12-18T13:38:22.867Z
---

Kanban: card detail side panel opened from a card (Blue List parity).

Route: https://alderoberge.com/design/demo/variant/kanban-lanes/ (variant id `kanban-lanes`). Depends on nothing; works with the menu task (`body-kanban-menu`), which gives the Enter key and the "Ouvrir" action. If that task has not merged yet, wire the click only.
Evidence: `tmp/parity/bluelist-rescout-4/apds-kanban-390.png` shows the phone layout with column tabs; no card detail exists anywhere on the board.

Blue Design files: `packages/data/src/Kanban.tsx`, `packages/data/src/Inspector.tsx` (reuse the inspector panel, do not write a new one), `packages/ui` SplitPane for the resizable side panel.
Reference to port from (read-only): `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui-smart.js` lines 620-640 (click opens detail, Shift/Ctrl click multi-select, `kb-detail` aside at ~line 1316 with a close button labelled "Fermer").

Do:
1. Clicking a card (not its arrow buttons) opens a detail panel with the card title, column, and its fields from `item`. It uses the inspector panel and is resizable with SplitPane. On phones (under 768 px) it becomes a full-width dialog over the board, not a page change.
2. The panel has a close button as far from the right edge as the title is from the left, and Escape closes it. Opening a card keeps focus on the card when closed.
3. Shift or Ctrl/Cmd click selects several cards (aria-selected); the panel shows the count instead of a single card when more than one is selected.

Acceptance:
- Test: clicking a card calls `onOpen` / shows the panel with that card's title; Escape closes it and returns focus to the card; Shift-click twice selects two cards and the panel reports 2.
- `npx vitest run packages/data` passes; `npm run check` clean.
- Screenshots of the route at 1280 (panel docked right) and 390 (full-width dialog), light and dark. Save under `tmp/parity/`.

## Log

- 13:35 unit tests 316 green, biome clean; build done, next proof shots
- 13:33 tests green (10). biome, checks, build next
- 13:33 Kanban detail panel, selection, bulk bar, i18n written; running tsc and tests
- 13:27 read Kanban/Inspector/SplitPane; plan: selection in board-model, detail via Inspector+SplitPane, Undo via commit
- 13:27 worktree created, npm ci started
## Retro

Built on existing onOpen/M/Delete; added detail panel (Inspector + SplitPane, Dialog on phones), Shift/Ctrl multi-select, bulk bar with one-step Undo. Would scout the card layout first and set SplitPane sizes from the real page width (the variant is narrow, panel needed clamp tuning). WISH: a proof helper for pre-eval that waits for render (pre-eval ran before React mounted, needed a 1.5 s delay). WISH: shot.mjs flag for shift/ctrl click. WISH: the implementer prompt should say if a CI gate runs the full check (npm run check) so local checks match.
