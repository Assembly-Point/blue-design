---
id: 2026-12-18-implement-fix-main-coverage-gate-packages-commands-52-75-5
kind: implement
app: 
title: fix main: coverage gate packages/commands 52.75 < 53
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-68
created: 2026-12-18T03:36:03.832Z
claimed: 2026-12-18T03:36:55.189Z
heartbeat: 2026-12-18T03:41:11.338Z
deadline: 2026-12-18T04:06:55.189Z
pr: https://github.com/Assembly-Point/apds/pull/152
completed: 2026-12-18T03:46:15.959Z
---

main CI red since #144 (aabbd5b): npm run coverage -> ERROR: Coverage for functions (52.75%) does not meet packages/commands/src/** threshold (53%). Run 50217881910. Add tests for packages/commands/src (or adjust that threshold with a reason). Do not lower it silently.

## Log

- 03:41 PR #152 opened, waiting CI
- 03:40 tests pass: commands functions 52.75 -> 59.13; running biome/check/tsc
- 03:39 wrote domActions.test.tsx and useHistory.test.tsx; running
- 03:38 baseline: commands functions 52.75 confirmed; reading uncovered files
- 03:37 worktree created, npm ci running
## Retro

Coverage was 52.75 functions for commands; two pure-DOM and hook files (domActions, useHistory) were the cheapest lift to 59.13. Would check per-file function counts first next time. WISH: a script that prints the per-file uncovered functions for one floor without running the whole coverage config.
