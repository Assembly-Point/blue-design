# Gantt re-scout 4: Phototech pipeline chart vs APDS Gantt

Task: gantt-rescout-4 (scout-21), 2026-12-18. Read-only. APDS live: https://alderoberge.com/design/app/kitchen/#schedule. Reference: Phototech at http://127.0.0.1:7777/tasks (already running, not started by me, not stopped).

## Screenshots (tmp/parity/gantt-rescout-4/)
- apds-1280-light-schedule.png: Gantt, sections, zoom, Day/Week/Month, Occupancy toggle, legend
- apds-1280-dark-schedule.png: same in dark, tokens hold
- apds-390-light-schedule.png: phone, labels stacked above bars, bars run off the right edge
- apds-kitchen-page.png: page context at 1280
- ref-tasks-390.png, ref-tasks-1280-light.png: Phototech welcome/tour overlays only (see Limits)

## Capability table
| Capability | Reference (Phototech pipeline) | APDS (live) | Gap |
| --- | --- | --- | --- |
| Zoom, Day/Week/Month | rolling 90 s window only | present, working | low (done) |
| Sections, counts, collapse | flat live list | "Harvest 6 task(s)" sections, fold | low (done) |
| Occupancy view | concurrency flame | "Occupancy" toggle present | low (done) |
| Legend | stage colours | Dough / Bake / Pack legend | low (done) |
| Filter and sort | none in pipeline | filter box, sort and filter buttons | low (done) |
| Live rows, running first, rolling cap | running first, cap 4 waiting | no live sort or cap (pending task) | high for live ops |
| Idle collapse to summary line | "En pause, N restantes" | always full height (pending task) | med |
| Phone 390 labels | stack above bar | stacked (works) | low (done) |
| Phone 390 timeline | fits, ruler readable | bars cut at the right edge, no scroll cue or fade | med (new task filed) |
| Keyboard | not compared in frame | row arrows (onRowArrow), bar keys (onBarKey), focus-visible on main | low (code only, not driven live) |
| Dark mode | token based | renders correctly | low (done) |
| Empty state | not in frame | label only (labels.empty), no chart | low, not visually checked (no empty data set) |
| Loading and error states | not in frame | not seen on live | unverified |
| 500-task performance | not compared | no virtualisation (pending task) | med |

## Gaps and tasks
Already pending (not refiled): live rows running-first and rolling cap (p2); idle collapse (p3); 500-task virtualisation (p3).
Filed this round: `2026-12-18-implement-implement-gantt-phone-timeline-right-edge-scroll` (p2): right-edge scroll cue and fade on the phone timeline.

## Code pointers
- APDS main: `packages/data/src/Gantt.tsx` (828 lines on origin/main; stacked-label breakpoint line 145; sticky ruler line 593; keyboard line 671 to 737), `packages/data/src/Gantt.test.tsx`.
- Phototech: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` (`initPipelineChart`, `renderPipelineChart`, `PIPELINE_WINDOW_SECONDS`), `style.css` (`.pipeline-now-line`), `index.html` line 1737 (`#pipelineChartCard`).

## Limits
- The Phototech pipeline body was not captured cleanly: a welcome deck and a tour overlay (with a voice download) covered /tasks, and dismissing them by DOM click did not hold. Reference pipeline behaviour is taken from the code and the earlier scout (docs/comparisons/gantt-rescout.md). Re-shoot the pipeline card once the welcome flag can be set.
- APDS keyboard and empty/loading/error states were read from source, not driven live.

## Verdict
almost

Top 3 remaining gaps:
1. Live rows: running-first sort, rolling window and waiting cap (pending, p2).
2. Phone timeline: no right-edge scroll cue (filed, p2).
3. Idle collapse to one summary line (pending, p3), then 500-task virtualisation (pending, p3).
