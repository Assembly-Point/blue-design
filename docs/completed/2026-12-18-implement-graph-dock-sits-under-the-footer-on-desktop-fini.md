---
id: 2026-12-18-implement-graph-dock-sits-under-the-footer-on-desktop-fini
kind: implement
app: node-editor
title: Graph dock sits under the footer on desktop: finish branch agent/graph-dock-fix, PR, proof
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-100
created: 2026-12-18T06:13:34.752Z
claimed: 2026-12-18T06:13:54.156Z
heartbeat: 2026-12-18T06:20:31.349Z
deadline: 2026-12-18T06:48:54.156Z
pr: https://github.com/Assembly-Point/apds/pull/196
completed: 2026-12-18T06:20:43.490Z
---

PR #176 (dock) is merged, but at 1280x900 the dock body was hidden under the fixed footer on main. ship-63 fixed most of it on branch agent/graph-dock-fix (commit 63d415bd pushed, worktree C:\Users\demersa\Documents\GitHub\apds-graph-dock-fix): canvasHeight.ts sizes the graph split from the room above the footer, dock pane = 160 px body + 56 px chrome, SplitPane limits keep the dock body >= 160; measured dock body ~168 px at 1280x900 and 1440x900. REMAINING: (1) 1280x720 (short laptop screens): the page header above the graph leaves ~380 px so the body is ~137 px and the canvas 43 percent. Decision (made by the orchestrator, no need to ask): when the available height is below 800 px the dock starts COLLAPSED to its tab strip and a tab click opens it as an overlay sheet over the lower part of the canvas, exactly like the phone sheet (reuse that code path, keyed on height instead of width). (2) Prove on screen with real clicks, shot.mjs --eval printing measurements (dock body rect bottom <= footer rect top; body height >= 160; canvas >= 50 percent when open at >= 800 px): at 1280x900 light and dark: delete a node then open History: entry visible with its restore button; create a problem and click it: node selected and centred in the visible pane; 1280x720 collapsed then opened; 390x800 unchanged (50vh sheet, tabs: Problems, Execution, Logs, History, close = aria-label Close panel). LOOK at every PNG. (3) fetch + rebase onto origin/main (#195 node-phone toolbars are merging in the same file: resolve conflicts on the merits keeping both), node scripts/check.mjs, check-layers, check-i18n, tsc --noEmit, vitest packages/charts, biome, CHANGELOG en+fr + handoff, open the PR, wait for green CI, file the ship task.

## Log

## Retro

Measured the frame, not the viewport: the 800 px rule must read window.innerHeight (900 px screens stay docked). Frame border (2 px) pushed the dock 1 px under the footer. WISH: a shot.mjs flag that prints named element rects without the wait-race (--wait-text worked; --wait did not).
