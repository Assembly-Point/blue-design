# Gantt: sticky date ruler and keyboard row navigation

## Asked
Task `2026-12-17-implement-gantt-sticky-date-ruler-and-keyboard-row-navigat` (apds-parity queue, impl-72).

## Plan
- [x] Worktree agent/gantt-sticky from origin/main, npm ci
- [x] Pin ruler and occupancy strip (sticky wrapper), chart scrolls vertically (max-h 70vh)
- [x] Up/Down move focus to the same part of the neighbouring row
- [x] Focus ring via outline, not size
- [x] Vitest for keyboard row navigation
- [x] Proof PNGs at 390 and 1280, light and dark (tmp/parity/gantt-sticky)

## Decisions
- Plain wheel scrolls rows while they overflow; ctrl plus wheel keeps zooming. Otherwise the wheel zoom would swallow vertical scrolling once the chart has a height limit.
- No new text, so no i18n key added.
- No pure helper added, so no gantt-model test.

## Files touched
- packages/data/src/Gantt.tsx
- packages/data/src/Gantt.test.tsx
- CHANGELOG.md
- handoffs/2026-12-18-0400-claude-gantt-sticky.md

## Changelog line
The Gantt date ruler and occupancy strip stay pinned at the top while the rows scroll, Up and Down move the keyboard focus between rows, and a plain wheel scrolls the rows when they overflow (ctrl plus wheel still zooms).
  fr: La règle des dates et la bande d’occupation du diagramme de Gantt restent épinglées en haut pendant le défilement des lignes, les flèches Haut et Bas déplacent le focus clavier entre les lignes, et la molette fait défiler les lignes quand elles débordent (ctrl plus molette zoome toujours).

## Retro
Duration: ~25 min; Verified how: vitest (Gantt, gantt-model), biome; Wasted time on: reading the task file truncated in the Read output; Faster next time: read the task file with sed; Perfect? no; Follow-up: proof PNGs pending at time of writing.
