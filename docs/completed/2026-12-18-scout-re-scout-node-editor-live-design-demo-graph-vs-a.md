---
id: 2026-12-18-scout-re-scout-node-editor-live-design-demo-graph-vs-a
kind: scout
app: node-rescout
title: Re-scout node editor: live /design/demo/graph vs Auto Subs editor
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-16
created: 2026-12-18T00:27:44.997Z
claimed: 2026-12-18T00:30:52.928Z
heartbeat: 2026-12-18T00:36:44.058Z
deadline: 2026-12-18T01:15:52.928Z
pr: 
completed: 2026-12-18T00:36:50.015Z
---

Blue Design now has /design/demo/graph (typed pins, groups, multi-select, menus, inspector; more PRs landing). Open the Auto Subs editor in phototech (launch-app.mjs phototech, wait out the voice overlay, Video et audio > Sous-titres auto; read-only), screenshot both at 1280 and 390, light and dark, and list remaining gaps (visual polish, minimap, toolbar, bottom panel, AI assistant panel, run state, shortcuts, performance with 100 nodes) in docs/comparisons/node-rescout.md. File implement tasks only for gaps not already pending.

## Log

- 00:36 comparison written; filing 5 implement tasks
- 00:35 ref autosubs 1280 light done; dark and 390 shots next
- 00:35 phototech: seeded welcome-seen localStorage (read-only) to skip dialogs
- 00:33 phototech welcome dialog: Plus tard (not Terminer)
- 00:32 phototech /autosubs needs onboarding Passer click
- 00:32 phototech autosubs nav tried (media group > tab-autosubs)
- 00:31 Blue Design graph shots 1280/390 light/dark done
- 00:31 claimed; reading shot.mjs; screenshots Blue Design graph next
## Retro

Would check pending first and seed first-run localStorage flags before the first load; click-through dialogs in phototech were unreliable. Node-editor gaps: mobile canvas, inspector, file menu, auto-layout, assistant chips filed; run state, bottom tabs, node cards, chrome already pending. WISH: shot.mjs seed defaults for phototech first-run flags. WISH: taskq list pending --app filter.
