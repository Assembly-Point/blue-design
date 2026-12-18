---
id: 2026-12-17-implement-barchart-per-point-title-and-aria-like-autobots-
kind: implement
app: charts
title: BarChart per-point title and aria like autobots charts
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-76
created: 2026-12-17T23:49:05.838Z
claimed: 2026-12-18T04:25:51.484Z
heartbeat: 2026-12-18T04:27:40.231Z
deadline: 2026-12-18T04:55:51.484Z
pr: https://github.com/Assembly-Point/apds/pull/167
completed: 2026-12-18T04:33:55.384Z
---

Goal: make the APDS BarChart show a per-point hover title and aria-label like autobots stats charts (`<title>` with date, value).
Reference: autobots `ui/views/stats.js` tokenChart and qualityChart (lines 52-78).
Files: packages/charts/src/BarChart.tsx (bars already have aria-label and tabIndex; add `<title>` child to each bar and the formatted value), test next to it in packages/charts/src/.
Acceptance: test asserts the rendered text of the bar title for given data; screenshot of /design/demo charts section at 390 px and desktop.

## Log

- 04:27 BarChart
- 04:27 BarChart
## Retro

Start the proof earlier. npx serve lists directories instead of serving variant pages, so a SPA-aware static server was needed. jsdom needed a getBoundingClientRect spy. WISH: shot.mjs or a serve wrapper with SPA fallback for dist. WISH: taskq new keeps only the first word of --title. WISH: a PowerShell-safe way to run npm (Start-Process npm fails on the ps1 shim).
