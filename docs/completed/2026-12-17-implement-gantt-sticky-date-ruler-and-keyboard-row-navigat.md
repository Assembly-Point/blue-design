---
id: 2026-12-17-implement-gantt-sticky-date-ruler-and-keyboard-row-navigat
kind: implement
app: gantt
title: Gantt: sticky date ruler and keyboard row navigation
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-72
created: 2026-12-17T23:14:05.012Z
claimed: 2026-12-18T03:59:41.818Z
heartbeat: 2026-12-18T04:05:14.784Z
deadline: 2026-12-18T04:29:41.818Z
pr: https://github.com/Assembly-Point/apds/pull/160
completed: 2026-12-18T04:05:59.313Z
---

Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\gantt\gantt-ui-bar.js` (scroll listeners that keep the date ruler aligned) and `gantt-ui-row.js` (row selection).

Capability: a sticky date ruler on top of the chart, and a sticky task-name column while scrolling sideways (both already partly there in `Gantt.tsx`). Rows are keyboard reachable: Up and Down move the focus between rows, Enter selects, and each bar has an accessible name with its dates and progress.

APDS files to change: `packages/data/src/Gantt.tsx` only (plus a small test in `gantt-model.test.ts` for any new pure helper, e.g. `rulerLabels(range)`).

Acceptance:
- Ruler stays visible when the chart scrolls (check with `--click` and a scroll at 390 px wide).
- Focus ring visible, not a size change.
- Screenshot at 390 px and 1280 px, light and dark, saved to `tmp/parity/<id>/`.
- `npx biome check --write packages/data/src/Gantt.tsx` before the PR.

## Log

## Retro

Would read the task file with sed (Read truncated the Capability line). Proof needed a DOM hack: demo has 4 Gantt rows, so the pinned ruler only shows after cloning rows via --eval. WISH: a demo route with 20+ Gantt rows for proof. Focus ring not confirmed in a PNG (focus shot did not show it).
