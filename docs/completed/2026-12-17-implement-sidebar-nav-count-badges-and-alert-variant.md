---
id: 2026-12-17-implement-sidebar-nav-count-badges-and-alert-variant
kind: implement
app: shell
title: Sidebar nav count badges and alert variant
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: orch
created: 2026-12-17T23:49:06.152Z
claimed: 2026-12-18T03:16:28.792Z
heartbeat: 2026-12-18T03:16:28.792Z
deadline: 2026-12-18T03:46:28.792Z
pr: 125
completed: 2026-12-18T03:16:29.156Z
---

Goal: add count badges to the APDS sidebar nav items (number pill on the right, a "x/y" fraction and a red percent variant for alerts).
Reference: autobots sidebar (ref-home.png), pills at right of Overview, Tasks, Projects, Providers 18/20, Subscriptions 30%.
Files: packages/shell/src/Layout.tsx (nav item component), packages/ui (pill token only if none exists). Badge text is set by the caller, not hardcoded.
Acceptance: unit test renders a count, a fraction and an alert variant from props; visible in /design/demo light and dark.

## Log

## Retro

merged via PR 125
