---
id: 2026-12-17-implement-gantt-zoom-day-week-month
kind: implement
app: gantt
title: Gantt: zoom day/week/month
priority: 2
budget_min: 30
attempts: 0
status: superseded
agent: 
created: 2026-12-17T23:10:19.821Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

# Gantt: zoom levels

Gap (med): APDS Gantt has a fixed `dayWidth` (24 px). Reference shows a fixed window; users of a planning chart expect day, week and month scales.

Do ONE thing: a zoom control with three presets (day, week, month) that sets `dayWidth`.

Steps:
1. `gantt-model.ts`: export `GANTT_ZOOM` presets `{ day: 24, week: 8, month: 3 }` and a pure function `zoomStep(current, dir)`. Test first.
2. `Gantt.tsx`: buttons with icons (icons on every button, per AGENTS.md), `aria-pressed`, keyboard: `+` and `-` when the chart has focus.
3. Keep the chosen zoom in the URL query (`?zoom=week`), per the URL rule.

Acceptance: unit tests for `zoomStep`; screenshot at `https://alderoberge.com/design/demo/data` after clicking week zoom.

## Log

## Retro
