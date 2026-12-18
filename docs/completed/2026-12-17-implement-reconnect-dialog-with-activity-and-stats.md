---
id: 2026-12-17-implement-reconnect-dialog-with-activity-and-stats
kind: implement
app: phototech-live
title: Reconnect dialog with activity and stats
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-104
created: 2026-12-17T23:58:29.367Z
claimed: 2026-12-18T06:33:29.084Z
heartbeat: 2026-12-18T06:35:39.779Z
deadline: 2026-12-18T07:03:29.084Z
pr: https://github.com/Assembly-Point/apds/pull/202
completed: 2026-12-18T06:37:36.320Z
---

# Server reconnect dialog with last activity and resource bars
Reference: `ref-editor.png` ("Orville met plus de temps que prevu a repondre"): spinner, "Nouvelle tentative de connexion", last known server activity with time, queue count, GPU/VRAM/Temp/CPU/RAM tiles with bars.
Goal: packages/shell or packages/feedback new ReconnectDialog: title, retry line, a "last activity" block with relative time, and an optional stats grid (label, value, bar). Bar colour changes only by a threshold token, no size change on hover.
Files: new packages/feedback/src/ReconnectDialog.tsx and packages/feedback/src/reconnect-model.ts (retry delay formatter, bar percent clamp), tests on the model.
Acceptance: model tests (clamp 0 to 100, relative time for 7 s and 2 min in fr and en); demo screenshot light and dark; uses Dialog footer prop if actions are shown.

## Log

- 06:35 model, dialog, catalog, demo, variant written; testing
- 06:33 worktree made, npm ci running; no reconnect UI on main
## Retro

Built ReconnectDialog on packages/ui Dialog, model split for tests. Verified: 9 model tests plus feedback suite (72), check, check-layers, check-i18n, tsc, biome, 4 PNGs looked at. Would do differently: write the handoff with real ticks as I go (I ticked the last boxes early). Faster next time: the implementer prompt named routes that moved; find the variant id first. WISH: shot.mjs --eval output could be printed to stdout in the same run as the PNG path; a single script that builds, serves, and shoots would save 4 round trips.
