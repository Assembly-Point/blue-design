---
id: 2026-12-18-ship-merge-calendar-drag
kind: ship
app: calendar
title: merge calendar-drag
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-72
created: 2026-12-18T06:51:51.801Z
claimed: 2026-12-18T06:52:18.874Z
heartbeat: 2026-12-18T07:03:08.932Z
deadline: 2026-12-18T07:12:18.874Z
pr: 204
completed: 2026-12-18T07:09:43.772Z
---

PR https://github.com/Assembly-Point/apds/pull/204, branch agent/calendar-drag, worktree C:\Users\demersa\Documents\GitHub\apds-calendar-drag

## Log

- 07:03 merged PR 204, watching deploy
## Retro

Merged PR 204 (squash) after rebase onto main cf5d40f7; CI green on d4afccea (2m13s). Local: check.mjs, check-layers, check-i18n, tsc, vitest packages/data (280 pass), biome, build all OK. Visual proof on static server: Alt+Right move + Undo, pointer drag highlight, drop, Escape cancel, touch long-press drop at 390 dark, click opens dialog, arrow/Enter nav: all worked; PNGs copied to apds-parity tmp. Deploy run 50244335866 stayed pending (queued) past 07:09 UTC, not confirmed live. WISH: touch-action none on chips blocks page scroll starting on a chip on phones; check-links times out without a server; leftover folder apds-calendar-drag has node_modules after worktree was deregistered.
