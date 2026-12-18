---
id: 2026-12-18-ship-merge-a11y-focus
kind: ship
app: a11y-focus
title: merge a11y-focus
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: impl-41
created: 2026-12-18T01:25:58.078Z
claimed: 2026-12-18T01:35:17.805Z
heartbeat: 2026-12-18T01:38:52.954Z
deadline: 2026-12-18T01:55:17.805Z
pr: https://github.com/Assembly-Point/apds/pull/83
completed: 2026-12-18T01:40:39.404Z
---

PR https://github.com/Assembly-Point/apds/pull/83, branch agent/a11y-focus, worktree C:\Users\demersa\Documents\GitHub\blue-design-a11y-focus. Routes shown: /design/demo/data/ (Button). Node card, Gantt bar, kanban card, calendar day not shown in PNG yet.

## Log

- 01:34 released (attempt 1): NOT MERGED. Visual proof regression on PR 83 (head 2cf5eb4, CSS-only diff on origin/main 364bbaa). Built main baseline (origin/main archive, scratch) vs PR build, same shot.mjs, 1280x900 and 390x800 light, --wait 2500. Shots in scratchpad shots/: mp-demodata-1280.png, mp-appearance-390.png, mp2-demodata.png (retry, identical). /design/demo/data at 1280: main shows Timeline Gantt, Calendar grid (December 2026) and Mind map; PR shows Timeline and Mind map only, calendar missing, layout compacted. /design/settings/appearance at 390: PR loses the selected-state highlight on Mode (Auto no longer green chip) and tile layout changes (Style grid 3 cols, Retro bevel label wraps). Likely cause: the 7 new @source globs (adaptive, automations, charts, shell, systems, three, specs) generate utilities that now apply to existing markup, changing layout. Not verified: keyboard Tab ring on /components, dark mode, other routes (home/elements/graph/pager/roadmap diffs were noisy, spinners animate). Needs: narrow the @source globs, or fix the conflicting classes, then re-shoot. Heads up: PR 82 (ship-13) also edits styles.css @source list.
- 01:27 claimed; checking PR 83 state
## Retro

Part A (PR 83) was already merged by Alex at 01:33 (not by this agent); live Tab ring verified on /design/components (Ghost focused). Part B: main already has all 6 extra globs; live (4b7fea6) vs A-only local build at /design/demo/data 1280, /design/settings/appearance 390, /design/components 1280, /design/demo/graph 1280: no visible regression reproduced, so no PR for B. Per-package bisect not run (nothing to bisect). WISH: taskq should show the PR state before claim.
