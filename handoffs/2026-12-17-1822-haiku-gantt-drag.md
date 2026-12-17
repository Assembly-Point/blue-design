# Gantt: drag bars to move and resize

## Asked

Gantt drag-to-move and resize, like blue-list, from the parity task `2026-12-17-implement-gantt-drag-bars-to-move-and-resize-blue-list-par`.

## Plan

- [x] pure `moveBar` / `resizeBar` in gantt-model.ts, tests
- [x] Gantt.tsx pointer drag (bar and edge handles), keyboard arrows, `onChangeTask` on drop
- [x] fr/en keys `Data.Gantt.Keys`
- [x] vitest packages/data (75 pass), biome
- [ ] tsc and visual screenshot (not run: machine had about 2 GB free RAM, tsc ran out of memory)

## Decisions

- Drag state lives in component state; `onChangeTask` fires once on pointer up, not per move.
- Keyboard commits each key press immediately.

## Files touched

- packages/data/src/gantt-model.ts, gantt-model.test.ts, Gantt.tsx, catalog.ts, index.ts
- CHANGELOG.md

## Changelog line

Timeline bars can be dragged to move a task or dragged by their edges to resize it, snapping to whole days. With a bar focused, arrow keys move it one day and Shift plus arrows resize it.
fr: Les barres de l’échéancier se glissent pour déplacer une tâche, ou par leurs bords pour la redimensionner, par journée entière. Avec une barre sélectionnée, les flèches la déplacent d’un jour et Maj + flèches la redimensionnent.

## Retro

Duration: about 25 min; Verified how: vitest packages/data (75 pass), biome; Wasted time on: npm ci OOM (fell back to junction to shared node_modules), tsc OOM; Faster next time: pre-warm node_modules or skip npm ci when a shared node_modules exists; Perfect? no; Follow-up: run tsc and shot.mjs when RAM is free.
