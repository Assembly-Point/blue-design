# Gantt: 500-task stress and row virtualisation
## Asked
Task gantt-500-task (taskq): measure a 500-task Gantt, virtualise rows if slow, keep sticky ruler, keyboard Up/Down, groups, folds, selection working. Proof at 1280 and 390, light and dark.

## Plan
- [x] worktree agent/gantt-virtual, npm ci
- [x] gantt-window.ts: rowOffsets + visibleRows (pure) with tests
- [x] Gantt.tsx: window from scrollTop, spacers, focus to off-screen row, SSR-safe window access
- [x] 500-task variant gantt-stress-500 (demos/ganttStress.tsx)
- [x] vitest packages/data, tsc, check scripts
- [x] build, serve, shots (light, dark, 1280, 390), timing

## Decisions
- Fixed row heights from ROW (36) and NARROW_ROW (44); section rows stay ROW.
- Overscan 8 rows; fallback viewport 600 px until measured (tests have no layout).
- aria-rowcount and aria-rowindex are not on the Gantt today (rows are plain divs, no grid role); not added, so no change in semantics. Rows carry data-gantt-index instead.

## Files touched
- packages/data/src/Gantt.tsx, gantt-window.ts, gantt-window.test.ts, Gantt.virtual.test.tsx
- packages/data/src/demos/ganttStress.tsx, packages/data/src/variants.ts
- CHANGELOG.md

## Changelog line
Gantt with hundreds of tasks: only the rows near the viewport are drawn.
  fr: Échéancier avec des centaines de tâches : seules les lignes près de la zone visible sont dessinées.

## Retro
Duration: about 30 min; Verified how: vitest data (316 passing), tsc, check scripts; Wasted time on: reading compacted file output; Faster next time: Read with offset for big components; Perfect? no; Follow-up: before-count baseline not measured (no pre-change build).
