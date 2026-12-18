---
id: 2026-12-17-implement-progress-with-count-and-eta
kind: implement
app: ui
title: Progress with count and ETA
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-49
created: 2026-12-17T23:23:52.977Z
claimed: 2026-12-18T02:07:25.796Z
heartbeat: 2026-12-18T02:14:29.342Z
deadline: 2026-12-18T02:37:25.796Z
pr: https://github.com/Assembly-Point/apds/pull/102
completed: 2026-12-18T02:15:20.499Z
---

Gap: the Progress component shows a bar only. Hexalt shows "Preparing the diagrams 0/29", an estimate of time left, and tells the user they can read while it runs. Reference test: Hexalt-1 src\components\print\RulesDiagramCaptureProgress.test.tsx and pdf-busy-status.tsx.

APDS to change: packages/ui/src/Progress.tsx (add optional count, total and eta props) plus a pure eta function with tests in a new file packages/ui/src/progress-eta.ts. Do not change the existing bar look.

Acceptance: progress-eta tests assert returned strings and numbers for given inputs (for example 0 of 29 with no samples gives "estimating", 10 of 20 after 10 s gives about 10 s). Screenshot in light and dark under tmp/.

## Log

- 02:14 shots done, servers stopped; committing
- 02:13 fixed error bar width; rebuilding for shots
- 02:11 demo route demo/progress + tsc; next build and shots
- 02:10 eta math, Progress, catalog keys written; npm ci done; next vitest, demo
- 02:07 worktree made, npm ci started, reading Progress
## Retro

Would have checked the Button fit for longer labels before the first shot (Pause truncated). Would have used a static server with clean URLs from the start (npx serve 404s on /design routes). WISH: shot.mjs wait-for-text flag and a clean-URL static server script. Proof: route /design/demo/progress, shots at 1280 and 390 light and dark.
