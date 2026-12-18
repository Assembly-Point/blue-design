# Kanban card menu and keyboard (parity task kanban-card-right-click)

## Asked
Blue List parity: kanban card right-click menu, long press, keyboard open and move, Delete with Undo.

## Plan
- [x] Check origin/main: right-click menu, long press, arrow-key moves already exist (PR #76, #98)
- [x] Add Enter/Space open (optional onOpen prop), "Ouvrir" first in the menu
- [x] Delete key removes the card with an Undo strip
- [x] Kanban.test.tsx (4 outcome tests), demo wires onOpen
- [x] Build, screenshots 1280/390 light and dark with menu open

## Decisions
- Arrow keys keep moving the card (existing behaviour, tested in board-model); the brief's "arrows move focus" is not done.
- Shift+arrows and M for a column move: not done (arrows already move the card).
- Menu Delete keeps its confirm dialog; Undo applies to the keyboard Delete.

## Files touched
- packages/data/src/Kanban.tsx, Kanban.test.tsx, catalog.ts, demos/componentDemos.tsx, CHANGELOG.md

## Changelog line
Kanban cards open with Enter, a deleted card can be brought back with Undo, and the card menu starts with Open.
  fr: Les cartes du kanban s’ouvrent avec Entrée, une carte supprimée au clavier se rétablit avec Annuler la suppression, et le menu de carte commence par Ouvrir.

## Retro
Duration: about 25 min; Verified how: vitest 4 tests, tsc, check-layers, check-i18n, build, 4 PNGs in tmp/parity; Wasted time on: task brief was stale (most of it already on main); Faster next time: diff origin/main against the brief first; Perfect? no; Follow-up: Shift+arrow and M column moves; French nbsp before ":" in catalog.
