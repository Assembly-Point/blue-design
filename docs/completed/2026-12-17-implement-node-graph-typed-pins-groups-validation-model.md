---
id: 2026-12-17-implement-node-graph-typed-pins-groups-validation-model
kind: implement
app: node-editor
title: Node graph: typed pins, groups, validation (model)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-4
created: 2026-12-17T23:14:48.078Z
claimed: 2026-12-17T23:20:24.726Z
heartbeat: 2026-12-17T23:23:01.236Z
deadline: 2026-12-17T23:50:24.726Z
pr: https://github.com/Assembly-Point/apds/pull/36
completed: 2026-12-17T23:25:28.144Z
---

Series 1/5 for the Blue Design NodeEditor (parity with Auto Subs studio).

Gap: Blue Design graph model has no typed pins, no groups, no validation issues. Reference: vvd-photo-metadata src/vvd_photo/web/static/autosubs-studio.js (portDef, wireError, canConnect, validateNow, issuePorts, groupSelection, groupRect).

Do: extend packages/charts/src/graphModel.ts (pure, no DOM) with
- pin types (string id) and a connect check that returns a reason when the types do not match (reuse wouldCycle and connect),
- validateGraph(g) returning issues {node?, pin?, level: "error"|"warn", message},
- groups: groupNodes(g, ids, label) and ungroup(g, groupId), groups keep member ids.
Tests next to the code in graphModel.test.ts: assert returned values only (no copy checks).

Files: packages/charts/src/graphModel.ts, packages/charts/src/graphModel.test.ts. Do not touch NodeEditor.tsx (series 2+).
Acceptance: npx vitest run packages/charts/src/graphModel.test.ts passes; typecheck passes; biome check --write clean.

## Log

- 23:23 graphModel + tests + catalog key written; running checks
- 23:21 worktree ready, npm ci running, reading graphModel
## Retro

Would start with the narrow tsconfig (full tsc OOMs under load) and skip the first full-file read. WISH: a taskq-checks script that runs vitest for one file, biome and the narrow typecheck in one command. WISH: shot.mjs accepting a local file path so test output can be rendered without a dev server.
