---
id: 2026-12-17-implement-unify-the-two-searchbox-copies
kind: implement
app: data
title: Unify the two SearchBox copies
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-105
created: 2026-12-17T23:23:53.170Z
claimed: 2026-12-18T06:33:41.962Z
heartbeat: 2026-12-18T06:35:09.463Z
deadline: 2026-12-18T07:03:41.962Z
pr: https://github.com/Assembly-Point/apds/pull/203
completed: 2026-12-18T06:40:01.082Z
---

Gap (duplication, not a missing feature): SearchBox exists twice, in packages/commands/src/SearchBox.tsx and packages/data/src/table-parts.tsx (line 146). Two copies drift apart. Before a third copy appears, keep one.

Reference for the bar: Hexalt-1 src\components\print\rules-v2-search.tsx (search over the rule index).

APDS to change: keep packages/commands/src/SearchBox.tsx as the one source, have packages/data/src/table-parts.tsx import it (check the package dependency direction first: data must not create a cycle with commands). Delete the copy only after imports point to the single source.

Acceptance: a test renders the shared SearchBox with a value and asserts the onChange value. Run npx vitest on packages/data and packages/commands, then npm run check. No behaviour change: screenshot a table page before and after, under tmp/.

## Log

## Retro

Would check the table toolbar layout (flex wrapper vs block) and the native search cancel button before the first shot; proof took two rebuilds. WISH: a shot.mjs flag to list computed widths of an element. Duration ~25 min.
