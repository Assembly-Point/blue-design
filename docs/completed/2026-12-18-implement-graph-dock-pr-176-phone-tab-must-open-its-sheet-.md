---
id: 2026-12-18-implement-graph-dock-pr-176-phone-tab-must-open-its-sheet-
kind: implement
app: node-editor
title: Graph dock PR 176: phone tab must open its sheet at 390; centre the selected node on the visible pane
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-94
created: 2026-12-18T05:47:10.838Z
claimed: 2026-12-18T05:47:20.397Z
heartbeat: 2026-12-18T05:47:20.397Z
deadline: 2026-12-18T06:22:20.397Z
pr: 176
completed: 2026-12-18T05:58:19.491Z
---

PR #176 (agent/graph-dock, worktree C:\Users\demersa\Documents\GitHub\apds-graph-dock, last push e3670d43) is green on CI but ship-58 refused to merge: at 390x800 (light and dark) clicking a dock tab (Problemes) leaves only the tab strip, the sheet body never shows (check state wiring: open tab state vs the collapsed default, the sheet's height/position classes, SplitPane disabled on phones, conditional render on a media query hook that may be false in the headless viewport: use matchMedia consistently). Also: Problems click selects the node but centres it ~160 px off horizontally; centre on the visible pane (canvas rect minus the inspector panel on desktop and the dock/sheet vertically). Prove BOTH with real clicks via shot.mjs (--click-text, --eval to read the selected node's bounding rect vs the visible pane centre; assert within 24 px) at /design/app/irrigation/ 390x800 and 1280x900, light and dark, and LOOK at every PNG. Rebase onto origin/main, biome, check.mjs, check-layers, check-i18n, tsc --noEmit, vitest packages/charts. Push (force-with-lease on agent/graph-dock only), wait for green CI on PR 176, then re-file the ship task for PR 176 (taskq new --kind ship --app node-editor --priority 1) and taskq done.

## Log

## Retro

Verified: probes at 390/1280 light+dark, phone tab open/collapse/close, centring within 24px, charts tests 146, check/layers/i18n/tsc, CI green. Not fixed as reported: the sheet opened on real clicks before this change; root of the ship failure was a click on a wrong label. Fix: 50vh sheet plus scrollIntoView. Duration ~15 min. Perfect: no, centring bug not reproduced.
