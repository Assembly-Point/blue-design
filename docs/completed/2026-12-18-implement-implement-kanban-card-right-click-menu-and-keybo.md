---
id: 2026-12-18-implement-implement-kanban-card-right-click-menu-and-keybo
kind: implement
app: kanban
title: implement: kanban card right-click menu and keyboard open/move (Blue List parity)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-103
created: 2026-12-18T06:24:34.375Z
claimed: 2026-12-18T06:25:42.517Z
heartbeat: 2026-12-18T06:29:00.470Z
deadline: 2026-12-18T06:55:42.517Z
pr: https://github.com/Assembly-Point/apds/pull/200
completed: 2026-12-18T06:33:06.508Z
---

Kanban cards: right-click menu and keyboard open/move (Blue List parity).

Route: https://alderoberge.com/design/demo/variant/kanban-lanes/ (variant id `kanban-lanes`).
Evidence: `tmp/parity/bluelist-rescout-4/apds-kanban-1280.png` (cards have only a grip icon and arrow buttons; no context menu).

Blue Design files: `packages/data/src/Kanban.tsx` (Card, column sections, `move`). Add `Kanban.test.tsx` next to it.
Reference to port from (read-only): `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui-smart.js` lines 600-640 (card `onkeydown` Enter opens detail, `oncontextmenu` opens `cardMenu`, `tabindex=0`), and `components\kanban\kanban-ui-move.js` lines 466-480 (ArrowUp/ArrowDown move focus between cards, Escape closes detail).

Do:
1. Card gets `tabIndex={0}`, Enter/Space calls `onOpen(item.id)`, ArrowUp/ArrowDown move focus to the previous/next card in the same column, ArrowLeft/ArrowRight call `move` to the neighbouring column (same as the arrow buttons).
2. `onContextMenu` on a card opens a menu (prevent the native menu) with the same actions as the arrow buttons plus "Ouvrir". Use the shared popup/menu component from `@apds/ui`, popups over page changes, icons on every item, Escape closes.
3. Keep the existing drag and the arrow buttons. Props stay optional so existing demos do not change.

Acceptance:
- `packages/data/src/Kanban.test.tsx`: Enter on a focused card calls `onOpen` with the card id; ArrowRight moves the card to the next column (assert the new column order); a contextmenu event on a card shows a menu whose first action is "Ouvrir" (assert by role/name, not by copy length).
- `npx vitest run packages/data/src/Kanban.test.tsx` passes; `npm run check` clean.
- Screenshot of the route at 1280 after right-click, light and dark, and at 390 (the menu fits the screen, no clipped labels). Save as PNG under `tmp/parity/`.

## Log

## Retro

Most of the brief was already on main (context menu, long press, arrow moves). Added Enter/Space open, Delete with Undo, Ouvrir first in menu, Kanban.test.tsx, demo onOpen. Would check origin/main diff against the brief before coding. Not done: Shift+arrow and M column moves; French nbsp before colon in catalog. WISH: taskq show should print the current file list on main for a task's named component.
