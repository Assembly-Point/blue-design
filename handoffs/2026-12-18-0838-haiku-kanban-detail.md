# Kanban card detail panel and multi-select

## Asked
Parity task kanban-card-detail-panel (impl-114): card detail panel (side on desktop via SplitPane, full-width dialog on phones), opened by Enter, click, double-click or Ouvrir; edit title/notes/labels with Undo; Shift/Ctrl click multi-select with a selection bar (move, delete, clear).

## Plan
- [x] Check origin/main: Enter/Space onOpen, M picker, Delete+Undo, Shift+Arrow already exist; reuse them
- [x] board-model: selectionAfterClick, moveMany, removeMany, optional notes/labels on BoardItem
- [x] KanbanDetail.tsx: CardDetail (Inspector with Save/Revert) and SelectionSummary
- [x] Kanban.tsx: detail panel, selection, bulk bar, one undo per bulk change
- [x] Tests: board-selection.test.ts, Kanban.detail.test.tsx (open, Escape focus restore, 2 selected, bulk move + undo, save edit)
- [x] Proof PNGs in tmp/parity/kanban-detail-*.png (1280 and 390, light and dark)
- [ ] Ship: PR, ship task, taskq done

## Decisions
- Enter, click, double-click and Ouvrir all open the panel; the app's onOpen still fires.
- Multi-select uses toggle semantics: Shift or Ctrl/Cmd adds or removes a card; a plain click clears the selection and opens the card.
- Phone (under 768 px) uses the shared Dialog, desktop uses SplitPane id "kanban-detail" (60 to 52 percent start, clamped 42 to 66).
- Labels are typed comma-separated; notes and labels are optional fields on BoardItem.

## Files touched
- packages/data/src/Kanban.tsx, KanbanDetail.tsx (new), board-model.ts, catalog.ts
- packages/data/src/board-selection.test.ts (new), Kanban.detail.test.tsx (new)
- CHANGELOG.md, handoffs/2026-12-18-0838-haiku-kanban-detail.md

## Changelog line
Kanban: click or Enter on a card opens a detail panel ...
  fr: Tableau kanban : un clic ou la touche Entrée sur une carte ouvre un panneau de détail ...

## Retro
Duration: about 25 min of build plus proof. Verified how: vitest packages/data (316 pass), tsc --noEmit, biome on changed files, check.mjs, check-i18n, check-layers, build, 8 PNGs read. Wasted time on: Python heredoc hung (no python3); an edit script hit the wrong return. Faster next time: use Edit tool, not node -e rewrites. Perfect? no. Follow-up: CardDetail draft does not resync when the same card changes outside (undo); the Inspector shows two close icons on phones.
