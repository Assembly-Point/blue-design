# Gantt re-scout: live Blue Design vs Phototech pipeline chart

Task: 2026-12-18-scout-re-scout-gantt-live-blue-design-vs-phototech-pipeline-c (scout-15). Read-only. Live Blue Design at https://alderoberge.com/design/demo/data. Reference: Phototech (vvd-photo-metadata, http://localhost:7777/, Queue tab, read-only, voice overlay waited out).

Screenshots (`tmp/parity/2026-12-18-scout-re-scout-gantt-live-blue-design-vs-phototech-pipeline-c/`):
- blue-design-1280-light.png, blue-design-1280-dark.png, blue-design-390-light.png
- ref-phototech-1280-light.png, ref-phototech-1280-dark.png, ref-phototech-390-light.png

Scope note: the Blue List Gantt was not scouted (blue-list down, not launched: memory limit, one app at a time). The Phototech Queue tab showed a paused import (1 365 pending), so the live pipeline chart body was collapsed/not visible in the captured frame; its behaviour below comes from code, not from the frame.

## Capability table

| Capability | Reference (Phototech pipeline) | Blue Design (live demo/data) | Gap |
| --- | --- | --- | --- |
| Zoom levels | not in pipeline (rolling 90 s window) | Day / Week / Month present and working | low (done) |
| Date ruler | rolling ruler `-90s ... maintenant`, 15 s ticks, "now" accent | date labels every week, scrolls away with the bars | med |
| Today / now marker | accent now-line, moves every frame | no today marker in frame | med (pending: today-marker task) |
| Live occupancy flame | concurrency flame above rows (how many run at once) | none | high for live ops |
| Live rows | running first, then most recent, cap 4 waiting, max rows | static list, no live sort | med |
| Idle collapse | whole body collapses when idle, hero shows "En pause -- N restantes" | always full height | low |
| Phone 390 | rows and hero stack; ruler stays readable | 180 px label column plus fixed-width timeline; the timeline is cut at 390 with no scroll cue and no sticky ruler; bars run past the edge | high |
| Phone overall 390 | queue card stacks, bottom nav is clear | bottom tab bar and footer overlap the queue list ("Import photos" cut under footer) | high (shell, check existing p1 phone tab bar task) |
| Light/dark | token-based, both fine | both render; dark frame not visually reviewed in this pass | unverified |
| Focusable bars / tooltip | not compared (not in frame) | bars are role=img with aria-label (shared-checkout source) | see pending tasks |

## Gaps and tasks

Pending already (not refiled): gantt sticky date ruler and keyboard row nav; gantt segmented bars with legend; gantt sections/sort/filter/subtasks; gantt 500-task stress and virtualisation; gantt collapsible groups, today marker and past shading; gantt focusable bars tooltip select (working); gantt zoom pinch and pan (working).

Filed by this scout:
1. Gantt phone layout: stack the label above each bar row below 600 px, or keep a sticky label column with a visible scroll cue and a 44 px row height; ruler stays visible. Priority 1.
2. Gantt live occupancy strip: a flame strip above the rows showing how many items run at once over the visible window, with the same time axis. Priority 2.
3. Gantt live rows: running rows first, the most recent activity next, a cap on finished and waiting rows, and a rolling window with a "maintenant" end tick. Priority 2.
4. Gantt idle collapse: when nothing is live, collapse the body to a one-line hero with the count. Priority 3.

## Code pointers

Blue Design: `packages/data/src/Gantt.tsx` (ROW 36, LABEL_W 180, fixed dayWidth 24), `packages/data/src/gantt-model.ts`, `apps/site/src/demo/DataDemo.tsx` line 118.
Phototech: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` lines 5710-6020 (`initPipelineChart`, `renderPipelineChart`, `PIPELINE_WINDOW_SECONDS`, `PIPELINE_TICK_INTERVAL_SECONDS`), `style.css` lines 6215-6340 (`.pipeline-tick`, `.pipeline-row-track` gridlines matching ruler, `.pipeline-now-line`), `index.html` line 1553 (`#pipelineChartCard`, `.queue-unified`).

## Verdict

Blue Design Gantt is still not a replacement for the Phototech live pipeline: no occupancy view, no live row sort, and it breaks at phone width. Planning-style features (zoom, drag) are now close. Harsh verdict: do not move the pipeline chart onto Blue Design Gantt yet.
