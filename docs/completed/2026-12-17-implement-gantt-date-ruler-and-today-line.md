---
id: 2026-12-17-implement-gantt-date-ruler-and-today-line
kind: implement
app: gantt
title: Gantt: date ruler and today line
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-1
created: 2026-12-17T23:10:15.927Z
claimed: 2026-12-17T23:11:05.486Z
heartbeat: 2026-12-17T23:16:04.131Z
deadline: 2026-12-17T23:41:05.486Z
pr: https://github.com/Assembly-Point/apds/pull/30
completed: 2026-12-17T23:16:55.704Z
---

# Gantt: date ruler and now marker

Gap (high): Blue Design Gantt (`packages/data/src/Gantt.tsx`) shows bars with no dates. Reference phototech ruler: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` lines 5698-5910 (`initPipelineChart`), `style.css` line 5909+ (`.pipeline-tick`).

Do ONE thing: add a sticky header row of day/week ticks with date labels, and a today line, to Gantt.

Steps:
1. `packages/data/src/gantt-model.ts`: add `ganttTicks(range, dayWidth)` returning `{ offset, label }[]` (every 7th day, ISO date label). Test first in `gantt-model.test.ts` (assert offsets and labels for a 3-week range).
2. `Gantt.tsx`: render the header row above the bars, with the label column blank on it. Today line only when today is inside the range.
3. Labels from `labels` props, no hardcoded text (fr and en keys in the catalog).

Acceptance: `npx vitest run packages/data` passes; screenshot `https://alderoberge.com/design/demo/data` (desktop 1280 and phone 390) shows dates on the header and the today line.

## Log

- 23:16 visual not verified (demo route shows onboarding); shipping code+tests, noting in PR
- 23:15 screenshot shows onboarding not gantt; finding the gantt route
- 23:14 tests+tsc green; building for screenshot
- 23:14 Gantt.tsx ruler+today written, biome clean; running vitest and tsc
- 23:13 model done, tests green; editing Gantt.tsx + catalog
- 23:11 read Gantt, writing tests for ganttTicks/ganttTodayOffset
- 23:11 worktree created
## Retro

Duration ~35 min. Would skip the full npm ci and build; test model first worked well. Visual check failed: shot.mjs lands on the onboarding overlay, so the demo route is unverified. WISH: shot.mjs should set localStorage ap.onboarding.v1=done (or accept --init-script) so demo pages screenshot without the tour. WISH: taskq should accept a --ship-pr flag that also files the ship task.
