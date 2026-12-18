# Gantt: zoom levels, ctrl-wheel zoom, today marker

## Asked

Parity task from docs/pending (implement, gantt): match the Gantt in blue-list / vvd-photo-metadata for zoom levels, ctrl-wheel zoom and a today marker column.

## Plan

- [x] worktree and npm ci
- [x] gantt-model: pxPerDay, parseGanttZoom, todayIndex
- [x] Gantt.tsx: zoom segmented control with icons, URL ?zoom=, ctrl+wheel steps, today column
- [x] fr and en catalog keys
- [x] tests in gantt-model.test.ts
- [x] vitest (76 data tests), biome, tsc, screenshots (see Log below)

## Decisions

- Zoom is discrete (no eased animation); the reference eases, noted as follow-up.
- Weekend shading not done: not in acceptance list.
- `dayWidth` prop removed: the only caller (apps/site DataDemo) never passed it.
- Ctrl+wheel attached natively with passive false so preventDefault stops page zoom.

## Files touched

- packages/data/src/gantt-model.ts
- packages/data/src/gantt-model.test.ts
- packages/data/src/Gantt.tsx
- packages/data/src/catalog.ts

## Changelog line

Timeline: zoom day, week or month, with ctrl plus wheel and a today column.
fr: Échéancier : zoom jour, semaine ou mois, avec Ctrl plus molette et une colonne pour aujourd’hui.

## Retro

Duration: about 25 min; Verified how: see Log; Wasted time on: npm ci background job died silently when launched from a subshell, reran as tracked background command; Faster next time: run npm ci as a tracked background command from the start; Perfect? no; Follow-up: eased zoom animation, weekend shading.
WISH: a single `taskq` or helper that runs npm ci and reports completion to the log file.

## Log

- 1828 worktree ../blue-design-gantt-zoom-levels created on agent/gantt-zoom-levels
