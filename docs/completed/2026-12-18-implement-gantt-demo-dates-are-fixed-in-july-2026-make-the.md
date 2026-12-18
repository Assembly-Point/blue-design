---
id: 2026-12-18-implement-gantt-demo-dates-are-fixed-in-july-2026-make-the
kind: implement
app: gantt
title: Gantt demo dates are fixed in July 2026: make them relative to today so the today line and past shading show
priority: 2
budget_min: 25
attempts: 0
status: completed
agent: impl-101
created: 2026-12-18T05:54:23.459Z
claimed: 2026-12-18T06:20:29.416Z
heartbeat: 2026-12-18T06:25:46.380Z
deadline: 2026-12-18T06:45:29.416Z
pr: https://github.com/Assembly-Point/apds/pull/199
completed: 2026-12-18T06:26:48.613Z
---

From ship-57 (PR #183): the farm schedule demo at /design/app/kitchen/#schedule uses fixed dates (2026-07..08), so with the real clock (December 2026 now) the today line and past-day shading never appear on the live page; they were only proven with a faked clock. Make the demo task dates relative to today (e.g. harvest windows start -10, -3, +4 days etc.; keep the same shape/stage durations; deterministic for tests via an injectable now). Also a variant of the demo/test stays fixed-date for vitest. The shading and today line must be visible in the default view (scroll the viewport so today is inside it). Proof: shot.mjs at /design/app/kitchen/ with the REAL clock, 1280x900 and 390x800, light and dark, scrolled to the schedule (--eval document.getElementById('schedule')?.scrollIntoView()); LOOK: red today line and subtle past shading visible, labels readable. Vitest outcome test that the generated tasks bracket today. Rebase on origin/main first (the kitchen page changes often).

## Log

## Retro

Proof: phone view hides today line (Gantt scrolls horizontally; default view starts at the earliest task), desktop shows it. Would check the shot before writing the test. WISH: shot.mjs --wait-text helps; a wait-for-root flag would save a retry (blank page on plain load).
