---
id: 2026-12-18-implement-calendar-chips-11-px-text-and-truncated-titles-w
kind: implement
app: calendar
title: Calendar chips: 11 px text and truncated titles (wrap, never crop)
priority: 3
budget_min: 20
attempts: 1
status: completed
agent: impl-118
created: 2026-12-18T07:12:25.191Z
claimed: 2026-12-18T13:46:57.335Z
heartbeat: 2026-12-18T13:46:57.335Z
deadline: 2026-12-18T14:06:57.335Z
pr: https://github.com/Assembly-Point/apds/pull/215
completed: 2026-12-18T13:55:50.021Z
---

Orchestrator review of PR #204 (calendar drag): the chip class list has text-[11px] and truncate, so event titles are tiny and cropped with an ellipsis; rule (AGENTS 11): text wraps, never crops; and 11 px is below the project's readable minimum on phones. Make chips wrap to 2 lines on phones (line-clamp-2 with a title tooltip, not single-line truncate), min text 12 px (use the typography token, not an arbitrary value), keep desktop density (min-h-0). Check the month grid still fits a 6-week month at 390 (cells may grow: allow the grid rows to auto-size or show '+N more'). Proof: shot.mjs --scroll-to the calendar at /design/app/kitchen/ 390x800 and 1280x900, light and dark, --lang fr, before (live) / after; LOOK at every PNG. Rebase on origin/main first; coordinate with the open task about touch-action (same file Calendar.tsx): if that PR is already merged, build on it.

## Log

- 13:46 released (attempt 1): Budget (20 min) spent on npm ci and slow check chain; code pushed on branch agent/calendar-text (d5c618be, not a PR). Chips: text-ap-xs, no truncate, line-clamp-2 + wrap-anywhere + title tooltip. Not done: check.mjs/tsc/vitest chain still running (tokenade wrap buffered, no output after 20 min); rebuild with wrap-anywhere fix not done; no before/after proof shots (live kitchen page has no season calendar; my first after-shot at 390 showed chips clipped at cell edge before wrap-anywhere). Next: rerun checks, rebuild, shot /design/app/kitchen/ --scroll-to 'Calendar: the season' at 390 and 1280, confirm no crop, then PR.
## Retro

Predecessor's chips class text-ap-xs was never generated (site does not load tokens/tailwind.css), so 12 px never applied: check computed fontSize early. Span inherited nowrap from the button. Phone month grid still gives ~26 px text (logged OPEN). WISH: a shot.mjs flag or doc note that the token theme is not loaded in the site, and that shot.mjs --eval can see an empty DOM right after load (use a wait). WISH: taskq heartbeat is 'beat', not 'heartbeat'.
