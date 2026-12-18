---
id: 2026-12-18-ship-merge-node-cards
kind: ship
app: node-editor
title: merge node-cards
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: ship-10
created: 2026-12-18T00:39:28.885Z
claimed: 2026-12-18T00:49:16.602Z
heartbeat: 2026-12-18T00:56:21.527Z
deadline: 2026-12-18T01:09:16.602Z
pr: 
completed: 2026-12-18T01:01:49.215Z
---

PR https://github.com/Assembly-Point/apds/pull/68, branch agent/node-cards, worktree C:\Users\demersa\Documents\GitHub\blue-design-node-cards

## Orchestrator decision (Alex is away; decided so you do not stop)
Resolve the two exclusive behaviours like this, then continue the merge:
1. Run status: main's record prop is the single source of truth (status keyed by node id, passed by the demo and by future run logic). The node card reads `status[node.id]`, falls back to a per-node `status` field only when the record has no entry. Delete the branch's separate per-node status plumbing that duplicates it; keep the card's status badge UI.
2. `issues` prop: main's `issues` is the source of truth (array of problems with node ids). The card issue badge and pin rings both read from it; when `issues` is absent derive it with `validateGraph`. Do not add a second prop with a similar name.
3. Keep BOTH sides' visuals and behaviours otherwise (cards from the branch; inspector, run status, minimap, toolbar from main). No duplicate declarations or markers. Rerun `npx vitest run packages/charts apps/site/src/demo`, `node scripts/check.mjs`, biome, full tsc, screenshot /design/demo/graph at 1280 light and dark, look at it: it must show coloured headers, labelled pins, status badges and the inspector together.

## Log

- 00:48 released (attempt 1): PR 68 conflicts with main in packages/charts/src/NodeEditor.tsx (5 hunks) and apps/site/src/demo/GraphDemo.tsx. Two behaviours to reconcile: (1) main (#64) passes status as a record prop status[nodeId] and draws the run label at h-8; (2) #68 reads per-node n.status, shadows status inside the node map, and adds an issues prop that collides with main's computed const issues = validateGraph(g). Needs a decision on the single source of run status (record prop or node field) before resolving. Rebase aborted; branch agent/node-cards left as pushed (cc25105). Not merged.
- 00:47 PR
## Retro

CI 1m30s (run 50196993749), merge->Deploy ~70s, live. Conflicts: NodeEditor.tsx 5 hunks, GraphDemo.tsx 2 (second rebase on main #70/#67 too). Resolved: status = record prop status[id] with n.status fallback (NodeRunStatus, 'failed'); issues prop with validateGraph fallback (local name problems); removed STATUS_COLOR/NodeStatus/withRunStates and Status.* catalog keys; demo drops sample-based issues prop (editor derives from current graph). Verified: vitest charts+demo 114 pass, tsc, check.mjs, biome. Live shot /design/demo/graph 1280 OK (headers, badges, inspector, issue ring). 390: canvas mostly empty, nodes only dots at fit zoom, labels hidden: looks broken. Console 401 on page load (not checked). WISH: taskq done should accept --id as positional-or-flag consistently (beat failed with --id).
