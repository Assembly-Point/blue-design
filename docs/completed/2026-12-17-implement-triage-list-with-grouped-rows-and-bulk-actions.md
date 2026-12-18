---
id: 2026-12-17-implement-triage-list-with-grouped-rows-and-bulk-actions
kind: implement
app: dashboard
title: Triage list with grouped rows and bulk actions
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-30
created: 2026-12-17T23:49:05.627Z
claimed: 2026-12-18T00:55:22.743Z
heartbeat: 2026-12-18T01:05:49.779Z
deadline: 2026-12-18T01:25:22.743Z
pr: https://github.com/Assembly-Point/apds/pull/79
completed: 2026-12-18T01:06:02.302Z
---

Goal: add a grouped triage list to Blue Design (`packages/data`): rows grouped by a key, each group has a count pill and a per-group action button, plus select-all and shift-click range select.
Reference: autobots `ui/views/stats.js` and the Overview "Needs attention" block (`ui/views/` overview file). Screenshot: tmp/parity/2026-12-17-scout-autobots-dashboard-vs-blue-design/ref-home.png.
Files to change: packages/data/src/ (new file TriageList.tsx, one component, under 400 lines), export it from packages/data/src/index.ts, add a catalog entry in packages/data/src/catalog.ts.
Acceptance: unit test (Vitest) that shift-click selects the range and select-all selects all visible rows; group count pill matches the row count; no em dashes; biome clean.

## Log

- 01:05 rebased on a51427c; pushing branch and opening PR
- 01:05 server stopped; writing changelog and handoff
- 01:04 tsc fixed, rebuilt, shooting
- 01:03 fixed group row order bug; rebuilding
- 01:01 shots on /design/demo/data
- 01:01 server on 5300 (pid 81760); taking screenshots
- 01:00 demo section added in DataDemo; biome+build next
- 00:59 looking for demo host for visual proof
- 00:58 a11y fixed; running check.mjs and tsc
- 00:58 fixing last biome lint
- 00:58 biome+vitest green; next check.mjs, tsc, handoff
- 00:57 TriageList + test + catalog written; running vitest
- 00:56 reading grid-selection reuse
- 00:55 read DataTable, catalog
- 00:55 worktree created at blue-design-triage-list
## Retro

Built TriageList on existing grid-selection rules; the time budget was tight (30 min) and the demo route and visual proof took most of it. Would decide the demo route in the brief up front. WISH: a taskq show-route hint or a shot.mjs --scroll-to selector (it needs the aria-label, not the id) would save a retry. WISH: a note that CLAUDE.md wants PNGs sent to the user, with a tool for that.
