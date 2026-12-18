# Comparison: Gantt (phototech vs Blue Design)

Task: 2026-12-17-scout-gantt-phototech-vs-blue-design. Scout: scout-5. Date: 2026-12-17.

## What the reference is

The phototech "Gantt" is a live pipeline monitor, not a planning chart. It sits at the top of the Queue tab (`vvd-photo-metadata`):

- `src/vvd_photo/web/static/app.js` lines 5698 to 5910 (`initPipelineChart`, `renderPipelineChart`, `ingestPipelineTelemetry`, rAF loop). 90 s rolling window, 15 s ruler ticks with a "maintenant" label, one track per recent queue item segmented by pipeline stage (12 stages, colour legend), an occupancy "flame" with stacked lanes, a thumbnail strip per item (up to 6), hover tooltip, row cap 24, card collapses when the queue is idle.
- `src/vvd_photo/web/static/style.css` lines 5909 onward (`.pipeline-chart-card`, `--pipeline-label-w 248px`, `--pipeline-meta-w 150px`, gridlines at 16.67 %).
- No planning Gantt (task rows, dependencies, drag) was found in `index.html` or `app.js`. The "Gantt" the owner remembers is this chart.

Reference was NOT shot live: `launch.bat` was started at about 23:10 and port 7777 never answered (`TCP connect ... failed`). Evidence is code-only for now. Screenshots `ref-*.png` are missing; a re-scout must add them.

## What Blue Design has

- `packages/data/src/Gantt.tsx`: one row per task, day columns at fixed `dayWidth` (24 px), bar filled to `progress`, four tones (acc, ok, warn, bad), sticky 180 px label button, `role="img"` bar with percent in aria-label, empty label. Horizontal scroll.
- `packages/data/src/gantt-model.ts`: `ganttRange`, `ganttBars`, `daysBetween`. Tested in `gantt-model.test.ts`.
- Demo: `apps/site/src/demo/DataDemo.tsx` line 69 onward (3 tasks). Route `/design/demo/data`.
- Screenshots: `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-17-scout-gantt-phototech-vs-blue-design\blue-design-gantt.png` (1280 px), `blue-design-gantt-m.png` (390 px), `blue-design-demo-data.png` (demo gallery, welcome dialog covers the page).

## Table

| Capability | Reference (phototech) | Blue Design | Gap |
| --- | --- | --- | --- |
| Time axis / date ruler | 90 s ruler, ticks every 15 s, "maintenant" | none: no dates, no ticks | high |
| Today / now marker | "maintenant" end of ruler | none | high |
| Zoom (scale of time) | fixed window, not zoomable | fixed `dayWidth`, no control | med |
| Segmented bars (stages) | per-stage segments, legend | one bar per task, no segments | med |
| Hover detail | tooltip follows mouse | none (aria-label only) | med |
| Click / select a bar | row-level | label button only, bar not clickable | med |
| Keyboard | not checked | labels are buttons; bars not focusable | med |
| Live updates | rAF interpolation, SSE snapshots | static props only | low (other use case) |
| Thumbnail / meta column | thumb strip, 150 px meta column | none | low |
| Empty state | collapses card when idle | text label | low |
| Row cap / large data | 24 rows cap | no cap, no virtualisation | med (check at 500 tasks) |
| Phone width | not checked | 390 px screenshot: bars scroll horizontally; need a look | med |
| Dark mode | CSS vars, dark skin | tokens; not checked in dark | med |
| Dependencies, drag/resize, groups | none | none | (not in reference; not required for parity) |

## Verdict

Blue Design Gantt is not yet at parity for the reference's day-one behaviour: a user of the phototech chart reads time from the ruler and sees "now". Blue Design shows bars with no axis. High gap: time axis and now marker. Medium gaps: zoom, segments, hover, bar keyboard selection, large-data check.

## Files

- phototech: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` (5698-5910), `style.css` (5909+)
- Blue Design: `packages/data/src/Gantt.tsx`, `gantt-model.ts`, `gantt-model.test.ts`, `apps/site/src/demo/DataDemo.tsx`

## Implement tasks filed

See `taskq list pending` for: gantt-time-axis (P1), gantt-zoom (P2), gantt-stage-segments (P2), gantt-bar-interaction (P2), gantt-live-mode (P3).
