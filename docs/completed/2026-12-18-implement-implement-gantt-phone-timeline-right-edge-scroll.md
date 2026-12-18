---
id: 2026-12-18-implement-implement-gantt-phone-timeline-right-edge-scroll
kind: implement
app: gantt
title: implement: gantt phone timeline right-edge scroll cue
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-102
created: 2026-12-18T05:49:04.348Z
claimed: 2026-12-18T06:20:38.039Z
heartbeat: 2026-12-18T06:26:24.383Z
deadline: 2026-12-18T06:50:38.039Z
pr: https://github.com/Assembly-Point/apds/pull/197
completed: 2026-12-18T06:26:40.353Z
---

# Gantt phone: show that the timeline scrolls sideways

Live route: https://alderoberge.com/design/app/kitchen/#schedule (also /design/demo/variants/ for the Gantt variant).
Evidence: tmp/parity/gantt-rescout-4/apds-390-light-schedule.png (bars run off the right edge at 390 px, no scroll cue, no fade).

Reference: phototech pipeline chart and Gantt both keep the time axis visible on narrow screens (scroll cue on the right edge).

Source: packages/data/src/Gantt.tsx (main). The timeline is `overflow-x-auto` (around line 593 sticky ruler, line 145 stacked-label breakpoint).

Do:
1. Below the stacked-label breakpoint, add a right-edge fade (CSS mask or gradient pseudo-element) on the scroller while more content is right of the viewport. Hide it when scrolled to the end.
2. Keep the date ruler sticky at the top of the scroller (already there; verify with a 390 screenshot after scrolling down 3 sections).
3. Colour change only on hover/focus; no size or position change.

Acceptance:
- Unit test: with scrollWidth > clientWidth the fade element is present; after scrolling to the end it is absent (assert on the data attribute or class, not on copy).
- shot.mjs https://alderoberge.com/design/app/kitchen/#schedule --w 390 --h 800 --scroll-to "Harvest and baking schedule" shows the fade on the right edge.
- Dark mode and fr (--lang fr) checked: fade uses token colours only (bg-panel).

## Log

- 06:26 pushed agent/gantt-edge, rebased on main, opening PR
- 06:25 build ok, after shots taken on 5620, reviewing
- 06:24 fix: cue re-read after each commit (zoom/filter width change); test added
- 06:22 before shots of live taken (bars cut at right edge, 390 light/dark)
- 06:20 worktree apds-gantt-edge created, npm ci running; reading Gantt.tsx
## Retro

Would check existing code before trusting the task premise (the fade already existed; the real gap was stale state after zoom/filter). Visual diff at load is nil, so the unit test is the proof. WISH: taskq claim should print the file list of the named component and whether a referenced fix already exists.
