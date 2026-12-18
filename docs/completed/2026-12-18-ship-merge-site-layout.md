---
id: 2026-12-18-ship-merge-site-layout
kind: ship
app: site-layout
title: merge site-layout
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-9
created: 2026-12-18T00:43:35.960Z
claimed: 2026-12-18T00:52:43.663Z
heartbeat: 2026-12-18T00:53:23.171Z
deadline: 2026-12-18T01:12:43.663Z
pr: 
completed: 2026-12-18T00:58:11.582Z
---

PR https://github.com/Assembly-Point/apds/pull/70, branch agent/site-layout, worktree C:\Users\demersa\Documents\GitHub\blue-design-site-layout

## Log

## Retro

PR #70 merged 00:55:23Z squash, branch deleted, worktree removed. CI red at first: biome lint in CHANGELOG/handoff; main moved and the rebase fixed it, no edits needed. CI 1m38s, CI not auto-triggered on push: gh workflow run CI. Deploy success 00:56:41Z, ~80s after merge. Live verified 390 wide: data (main scrolls to bottom, content ends above footer, footer and bottom nav stacked, dark), pager light full page ok. Retro: full-page shot of /data dark looks clipped (app is 100dvh with inner scroll, docH 2357), use the scrolled-viewport probe instead. Cosmetic: commit hash in footer sits above its row at 390. WISH: shot.mjs --scroll-bottom (scrolls every scroller then shoots viewport).
