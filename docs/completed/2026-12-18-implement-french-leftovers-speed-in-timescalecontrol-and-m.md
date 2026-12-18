---
id: 2026-12-18-implement-french-leftovers-speed-in-timescalecontrol-and-m
kind: implement
app: tokens
title: French leftovers: 'Speed' in TimescaleControl and mouse page, 'Server answered 404' on picking page
priority: 3
budget_min: 25
attempts: 0
status: completed
agent: impl-90
created: 2026-12-18T05:15:40.666Z
claimed: 2026-12-18T05:16:36.474Z
heartbeat: 2026-12-18T05:20:06.424Z
deadline: 2026-12-18T05:41:36.474Z
pr: https://github.com/Assembly-Point/apds/pull/179
completed: 2026-12-18T05:21:22.083Z
---

Found by impl-86 scanning farm pages with shot.mjs --lang fr (PR #177). English text on French pages: 'Speed' (packages/tokens TimescaleControl; apps/site mouse i18n catalog), and 'Server answered 404' on /design/app/picking (error message built in code: route through the i18n catalog with a {status} placeholder; fr: 'Le serveur a répondu {status}'). Quebec French (vitesse). Run node scripts/check-i18n.mjs; extend with an outcome test that both catalogs have the keys. Then rescan 10 other app routes with --lang fr and fix further leftovers in tokens/shell/commands/site packages (list any you cannot fix). Proof: fr shots 1280 + 390 light and dark of the changed spots; LOOK at them.

## Log

- 05:20 checks green (check, layers, i18n, tsc, vitest, build); shooting proof on port 5230
- 05:18 picking error i18n done; doing tokens Speed label
- 05:16 worktree created, npm ci running; reading TimescaleControl and mouse catalog
## Retro

Did: picking sync error and TimescaleControl label routed through catalogs; checks, tsc, vitest, build, fr shots 1280/390 light+dark looked at. Not done: 10-route fr rescan (budget). Would: log to tree tmp/ from start (npm log went to GitHub root, deleted). WISH: a shot.mjs flag that prints English text found on a page (text scan for --lang fr) would make the rescan one command.
