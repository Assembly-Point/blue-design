---
id: 2026-12-18-implement-implement-kanban-phone-layout-with-snap-columns
kind: implement
app: kanban
title: Implement kanban phone layout with snap columns
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-48
created: 2026-12-18T00:44:42.282Z
claimed: 2026-12-18T01:57:27.659Z
heartbeat: 2026-12-18T02:04:59.628Z
deadline: 2026-12-18T02:27:27.659Z
pr: https://github.com/Assembly-Point/apds/pull/98
completed: 2026-12-18T02:06:54.873Z
---

# Implement: Kanban phone layout with snap columns

Gap (med): at 390 px, Blue List's kanban keeps columns side by side and scrolls them with snap (reference `kanban.html` shell, `components/kanban/kanban-ui.css`). APDS `packages/data/src/Kanban.tsx` has no phone rule in the grep of its styles.

Reference to port from (read only): `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui.css` (snap and width rules).

APDS files: `packages/data/src/Kanban.tsx` and its CSS module or token rules in `packages/tokens/src/`.

Acceptance:
1. At 390 px, one column fills the width and horizontal scroll snaps column to column; column header stays visible; no horizontal page scroll.
2. A test asserts the column count visible for a given viewport class or the snap style applied (not copy).
3. Screenshot at 390 and 1280 into `tmp/`, light and dark, looked at before the PR.
4. Scrollbars follow the `--ap-*` theme tokens (project rule).
5. `npx biome check --write` on changed files; `npm run check` green.

## Log

- 02:04 phone shots: finding a route that renders Kanban
- 02:01 biome+tsc green; building
- 02:00 code done (Kanban phone strip/snap/menu btn, nearestLane + test); running biome+tsc
- 01:58 read Kanban.tsx; plan: phone lanes strip + snap, card menu button, 44px
- 01:57 worktree created, npm ci started, reading Kanban.tsx
## Retro

Would script the shot route first: shot.mjs --eval runs before lazy content, so --click-text Kanban was needed. WISH: shot.mjs --wait-selector before --eval. Serve -l 5190 was ignored, a foreign process held the port.
