---
id: 2026-12-18-implement-implement-kanban-keyboard-move-and-card-context-
kind: implement
app: kanban
title: Implement kanban keyboard move and card context menu
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-27
created: 2026-12-18T00:44:41.954Z
claimed: 2026-12-18T00:45:21.778Z
heartbeat: 2026-12-18T00:55:21.024Z
deadline: 2026-12-18T01:15:21.778Z
pr: https://github.com/Assembly-Point/apds/pull/76
completed: 2026-12-18T00:57:56.894Z
---

# Implement: Kanban keyboard move and card context menu

Gap (high): Blue List kanban lets you move a card between columns by drag, by keyboard and from a right-click menu. Blue Design `packages/data/src/Kanban.tsx` (185 lines) has none of the keyboard or menu paths.

Reference to port from (read only):
- `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui-move.js` (keydown move)
- `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui-smart.js` (contextmenu, keydown)

Blue Design files to change: `packages/data/src/Kanban.tsx`, its test file next to it, and the existing `ContextMenu` from `packages/commands/src/ContextMenu.tsx` (reuse, do not fork).

Acceptance:
1. Focused card: Arrow Left/Right moves it to the adjacent column, Arrow Up/Down moves it within the column; focus follows the card. Test asserts the resulting column order for given data (not the markup).
2. Right-click on a card opens the ContextMenu with: move to column (each column), move to top, delete. Delete is confirm-gated (Dialog, primary action right).
3. Icons on every menu item. Hover changes colour only.
4. Screenshot `https://alderoberge.com/design/demo/data/` is not enough: add a Kanban demo entry in `scripts/routes.mjs` if missing, and screenshot it at 1280 and 390, light and dark, into `tmp/`.
5. `npx biome check --write` on changed files; `npm run check` green.

## Log

- 00:55 Kanban added to /demo/data; rebuilding, screenshots next
- 00:54 no kanban page exists; adding /demo/kanban route
- 00:52 lint/tests green; building + tsc running
- 00:51 Kanban.tsx + moveByKey + catalog written; running install, tests
- 00:46 worktree ready, read Kanban/ContextMenu/Dialog
## Retro

Would find the page that renders each component before the build, since variants.ts is not used by any page, and add the Kanban demo first. WISH: a script that lists which route shows each component (for the screenshot step). WISH: a visual check that runs the right-click menu and arrow keys in one shot.png call (shot.mjs --key/--contextmenu).
