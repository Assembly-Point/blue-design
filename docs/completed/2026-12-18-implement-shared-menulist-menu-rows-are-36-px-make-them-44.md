---
id: 2026-12-18-implement-shared-menulist-menu-rows-are-36-px-make-them-44
kind: implement
app: ui
title: Shared MenuList/Menu rows are 36 px: make them 44 px on touch (coarse pointer) and phone widths
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-108
created: 2026-12-18T06:54:12.704Z
claimed: 2026-12-18T06:55:16.451Z
heartbeat: 2026-12-18T07:02:21.246Z
deadline: 2026-12-18T07:25:16.451Z
pr: https://github.com/Assembly-Point/apds/pull/206
completed: 2026-12-18T07:03:24.923Z
---

Found by impl-106 (PR #205): the shared MenuList/Menu/ContextMenu rows in packages/ui (grep MenuList) are 36 px tall, below the 44 px tap target rule on phones; they are used by every kebab menu, the card menus, node menus, column picker, etc. Fix once in the shared component: min-height 44 px when (pointer: coarse) or width <= 640 px (a CSS custom property/variant from tokens, not per call site), keep 36 px compact rows with a mouse on desktop, text wraps (never crop), icons stay aligned, scroll when taller than the viewport, themed scrollbar. Measure with shot.mjs --eval (getBoundingClientRect of [role=menuitem] heights) at 390x800 and 1280x900 on: Kanban card menu (variants index), node graph File menu (/design/app/irrigation/), table toolbar column menu (/design/app/kitchen/), light and dark, --lang fr once; LOOK at every PNG: menus still fit the viewport at 390 (flip/scroll). Vitest outcome test if there is logic (a class is a poor test: prefer measuring in a Playwright-free DOM test only if feasible, else rely on the --eval measurements in the PR body). Rebase on origin/main first.

## Log

- 07:02 proofs done; running checks, changelog, handoff
- 07:01 rows 44 phone/36 desktop kanban+file menu measured; finishing light/dark/fr proofs
- 06:57 edited MenuList rowStyle + responsive.css var; measuring next
- 06:55 worktree at apds-menu-rows, npm ci started
- 06:55 worktree created, npm ci started
## Retro

Would check the worktree path with a forward-slash echo before creating it (bash ate backslashes and the worktree landed at apds/..apds-menu-rows, fixed with worktree move). Would measure the MenuList row where it is rendered first: the Dropdown and node menus had their own row classes, found only by measuring (32 px). WISH: taskq claim --id should accept the full task id or a prefix; a task named 'shared-menulist-rows' in the prompt did not match and returned NO_TASK. WISH: shot.mjs --eval returns empty for button lists on some pages; a menu-height helper flag (--menu-heights) would save time.
