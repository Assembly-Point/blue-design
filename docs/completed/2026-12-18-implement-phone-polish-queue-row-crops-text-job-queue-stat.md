---
id: 2026-12-18-implement-phone-polish-queue-row-crops-text-job-queue-stat
kind: implement
app: phone-polish
title: Phone polish: queue row crops text, job queue stat tiles stack, table shows 2 of 4 columns at 390
priority: 2
budget_min: 35
attempts: 1
status: completed
agent: impl-70
created: 2026-12-18T01:26:38.020Z
claimed: 2026-12-18T03:58:20.308Z
heartbeat: 2026-12-18T04:03:23.692Z
deadline: 2026-12-18T04:33:20.308Z
pr: https://github.com/Assembly-Point/apds/pull/161
completed: 2026-12-18T04:06:15.542Z
---

From impl-34 follow-ups (PRs #77, #78 merged): (1) Queue rows crop the title (Index metadata) at 390: text must wrap, never crop. (2) JobQueue stat tiles stack in narrow containers: use a responsive grid (2 columns min) so they stay compact. (3) DataTable at 390 shows only two of four columns: add a card layout below 640 px (each row a stacked card with label/value pairs) or a clear horizontal scroll with sticky first column and an edge fade. Check routes /design/demo/data (queue, group-by table) and the job queue demo (see node scripts/demo-urls.mjs). Acceptance: shot.mjs 390x800 light and dark of each shows no cropped text and all columns' data reachable.

## Log

- 04:03 fixed sticky th (inline position overrode class); rebuilding; proof: table hscroll ok, pinned col next
- 03:56 released (attempt 1): Code edits made (worktree C:/Users/demersa/Documents/GitHub/apds-phone-polish, uncommitted: Queue.tsx row wraps, JobQueue.tsx auto-fit stat grid, DataTable.tsx pinned first column + min width). tsc and check-layers pass. Proof NOT done: shot.mjs eval scroll did not bring the Queue/Jobs/Table sections into view on /design/demo/data (dl/table not scrolled, page scroll is a nested container). Needs a demo route or shot flag to scroll the inner container, then before/after at 390 and 1280 light and dark. No ship task filed.
## Retro

Would beat the sticky th inline-style bug before the first screenshot (inline position overrode the sticky class). WISH: shot.mjs should print --eval return values, so scroll state can be checked without a screenshot.
