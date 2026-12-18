---
id: 2026-12-18-ship-merge-viewer-toolbar
kind: ship
app: phototech-live
title: merge viewer-toolbar
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-18
created: 2026-12-18T01:49:32.561Z
claimed: 2026-12-18T01:50:03.007Z
heartbeat: 2026-12-18T01:53:38.505Z
deadline: 2026-12-18T02:10:03.007Z
pr: 
completed: 2026-12-18T01:56:48.037Z
---

PR https://github.com/Assembly-Point/apds/pull/87, branch agent/viewer-toolbar, worktree C:\Users\demersa\Documents\GitHub\apds-viewer-toolbar.
Live route (after deploy): https://alderoberge.com/design/demo/image-viewer, section "Image viewer" (demo page title "Visionneuse d’image").
Proof PNGs in the worktree tmp/: viewer-light-1280.png, viewer-dark-1280.png, viewer-dark-390.png, viewer-keys-1280.png (R rotates the frame).
Note: origin/main moved (d444029) after the last check run; rebased cleanly, re-run check before merge.

## Log

## Retro

Merged PR 87 squash (CI red: biome format in CHANGELOG.md, fixed; 390 toolbar now one scrolling row, nowrap plus sm:flex-wrap). Verified: vitest packages/data 148 pass, check.mjs, check-layers, tsc, build, 390/1280 light+dark local and live (live 390 one row, 0 console errors). Deploy green. Remote branch deleted, worktree removed. Timings: CI ~1m25s, Deploy ~1m10s. Slowed: CI red on format only found after push; run biome check before push. WISH: ship task should list CHANGELOG format in its checks. Not done: demo colours #16202a etc. in ImageViewerDemo.tsx are hardcoded (sample image art, not UI tokens); not changed.
