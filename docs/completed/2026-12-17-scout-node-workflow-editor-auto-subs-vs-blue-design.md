---
id: 2026-12-17-scout-node-workflow-editor-auto-subs-vs-blue-design
kind: scout
app: node-editor
title: Node workflow editor: Auto Subs vs Blue Design
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-3
created: 2026-12-17T23:06:59.342Z
claimed: 2026-12-17T23:07:34.989Z
heartbeat: 2026-12-17T23:14:50.084Z
deadline: 2026-12-17T23:47:34.989Z
pr: 
completed: 2026-12-17T23:14:55.703Z
---

Reference: vvd-photo-metadata src/vvd_photo/web/static/autosubs-editor.js, autosubs-studio.js, autosubs-panels.js; also vvd-autosubs-corrector. Blue Design: find any node/graph/builder canvas (apps/site builder, packages/*). Goal: a reusable Blue Design NodeGraph system (nodes, ports, wires, minimap, pan/zoom, undo, workflows). Write the implement series: data model, canvas, interactions, inspector, run/status.

## Log

- 23:14 5 implement tasks filed; writing retro
- 23:13 photo launcher blocked by stale lock prompt (no kill, not mine); doing source-level comparison + Blue Design shots
- 23:13 photo launch via launch.ps1 in bg (b3tlo0v6u); checking 7777
- 23:10 launched photo app (pid 77320) on 7777
- 23:10 Blue Design components shots done (3); finding NodeEditor page
- 23:08 ref read, Blue Design charts/NodeEditor found; next: check servers + screenshots
- 23:07 started:
## Retro

Would do differently: check the reference launcher for interactive prompts before the scout starts (lost 15 min to a kill-old-process prompt with no stdin); launch with a free VVD_SERVER_PORT. Would open the Blue Design NodeEditor via a direct demo URL, not an anchor behind a welcome tour, and skip the tour in the shot. Did source-level comparison of 340 KB autosubs-studio.js; should have used tokenade skeleton for it. Five implement tasks all priority 1; rank them in the orchestrator.
WISH: a shot.mjs flag --noTour (or auto-dismiss the welcome dialog) so component screenshots show the component.
WISH: a launcher flag for reference apps that reuses or starts a server non-interactively (no 'kill old process?' prompt).
WISH: a taskq command 'scout-check' that reports which reference app ports are listening before a scout starts.
