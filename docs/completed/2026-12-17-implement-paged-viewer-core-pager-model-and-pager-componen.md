---
id: 2026-12-17-implement-paged-viewer-core-pager-model-and-pager-componen
kind: implement
app: ui
title: Paged viewer core: pager model and Pager component
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-10
created: 2026-12-17T23:23:52.077Z
claimed: 2026-12-17T23:44:48.159Z
heartbeat: 2026-12-17T23:46:52.836Z
deadline: 2026-12-18T00:14:48.159Z
pr: https://github.com/Assembly-Point/apds/pull/50
completed: 2026-12-17T23:49:40.947Z
---

Gap: Blue Design has no paged document or booklet viewer. Hexalt /rules is the reference (paged, keyboard, page n of N).

Reference to port from: C:\Users\demersa\Documents\GitHub\Hexalt-1\src\components\print\RulesV2Client.tsx (state and keyboard), RulesV2Toolbar.tsx (page nav).

Blue Design to change: new module packages/ui/src/Pager.tsx (or a new small package if ui is too big) plus packages/ui/src/catalog.ts entry. Keep each file under 400 lines.

Steps:
1. Pure model first: packages/ui/src/pager-model.ts with tests in pager-model.test.ts. Functions: clampPage(n, total), next, prev, first, last. Tests assert returned values only.
2. Component Pager.tsx: props pages (count), page (controlled), onPageChange, renderPage(index). Keyboard: ArrowLeft/ArrowRight, Home, End. Keep focus on the viewer.
3. Add to the catalog so it appears on the Components page with one example.

Acceptance: pager-model tests pass (npx vitest run packages/ui/src/pager-model.test.ts), npx biome check --write on changed files, and a screenshot of the demo page at 390 and 1280 px, light and dark, saved under tmp/.

## Log

- 23:46 pager model, component, catalog, demo route written
- 23:44 claimed, creating worktree
## Retro

Would wire the demo route in scripts/routes.mjs first, not after the 404. WISH: a one-command route-add recipe (demoPages + routes + scripts/routes.mjs + i18n). WISH: shot.mjs should serve SPA fallback for dist, or print the build list hint on 404.
