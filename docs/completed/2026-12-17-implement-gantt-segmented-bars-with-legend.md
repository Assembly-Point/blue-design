---
id: 2026-12-17-implement-gantt-segmented-bars-with-legend
kind: implement
app: gantt
title: Gantt: segmented bars with legend
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-80
created: 2026-12-17T23:10:19.995Z
claimed: 2026-12-18T04:46:12.873Z
heartbeat: 2026-12-18T04:53:44.897Z
deadline: 2026-12-18T05:16:12.873Z
pr: https://github.com/Assembly-Point/apds/pull/173
completed: 2026-12-18T04:56:15.412Z
---

# Gantt: segmented bars (stages)

Gap (med): reference draws one track per item split into stage segments with a legend (`vvd-photo-metadata/src/vvd_photo/web/static/app.js` 5698-5910, `style.css` 5909+ `.pipeline-legend-swatch`). APDS draws one solid bar per task.

Do ONE thing: let a task carry optional `segments` (`{ title, start, end, tone }[]`) and draw them inside its bar.

Steps:
1. `gantt-model.ts`: add `segments?` to `GanttTask`; `ganttBars` returns `segments` with offset and span. Test first (segment outside task range is clipped; no segments gives one bar as today).
2. `Gantt.tsx`: render segments as adjacent coloured blocks, a legend below the chart when any segment exists. Legend labels come from props.
3. Existing 3-task demo must render exactly as before when no segments are given.

Acceptance: `npx vitest run packages/data` passes; demo shows one segmented row (add it to `DataDemo.tsx`) in light and dark.

## Log

- 04:53 tests green again; tsc rerun; building for proof
- 04:52 tests green (data 223, seasonModel); running biome, tsc, checks, then changelog+handoff+PR
- 04:49 Gantt.tsx overlay+legend+i18n done; next demo row + tests + checks
- 04:48 model + tests green; next Gantt.tsx overlay and legend
- 04:47 worktree ready, reading model + Gantt.tsx; plan: segments in gantt-model, overlay in bar, legend
## Retro

Built model clipping + legend helper first, tests fast. Lost time on test fixtures and biome array-index key. Faster next time: a fixture helper for GanttBar. Visual: segments under ~3 days at week zoom truncate to one letter (no text wrap); follow-up for narrow segments. WISH: a shot.mjs --el that reports the bounding box of a selector.
