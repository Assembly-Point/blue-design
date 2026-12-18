---
id: 2026-12-17-implement-node-graph-named-workflows-save-load-templates
kind: implement
app: node-editor
title: Node graph: named workflows, save/load, templates
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-21
created: 2026-12-17T23:14:49.665Z
claimed: 2026-12-18T00:25:47.902Z
heartbeat: 2026-12-18T00:31:04.316Z
deadline: 2026-12-18T00:55:47.902Z
pr: https://github.com/Assembly-Point/apds/pull/67
completed: 2026-12-18T00:33:14.098Z
---

Series 5/5 for the Blue Design NodeEditor: named workflows, save/load, templates, persisted draft.

Gap: no workflow list and no saved graphs. Reference: autosubs-studio.js (loadWorkflows, setGraph, template, persistDraft, persistView, exportGraphFile).

Do: a pure store in packages/charts/src/workflowStore.ts (create, rename, duplicate, delete, list, save graph, load graph) with a storage adapter injected by the caller (localStorage in the app, memory in tests). Add a `WorkflowBar` toolbar (name field, workflow picker, New, Duplicate, Rename, Delete, Export JSON, Import JSON) in NodeToolbar.tsx. Delete asks for confirmation through a Dialog and never deletes silently. Draft and view are restored when the editor reopens. Document the new keys in the wiki-ready metadata only if a wiki page exists; do not add a paragraph of text on screen.

Acceptance: tests for create, rename, delete, save/load round trip, and import rejecting invalid JSON (assert the returned errors). Screenshot the toolbar at 1280 and 390 px into tmp/.
Files: packages/charts/src/workflowStore.ts (new), workflowStore.test.ts (new), NodeToolbar.tsx, index.ts exports. No network calls in tests. Depends on series 1 for the graph shape only.

## Log

- 00:31 fixing storage check via registerKey; then build + screenshots
- 00:29 store+tests+WorkflowBar+catalog+GraphDemo wiring done; running vitest/biome
- 00:28 workflowStore.ts + tests written; next WorkflowBar in NodeToolbar
- 00:26 worktree on agent/node-graph-workflows from agent/graph-demo; npm ci running
## Retro

Would scope it to one slice first: store plus bar, then NodeEditor wiring after #56 and #64. Partial: no draft/view restore, no templates. WISH: a check.mjs hint that names the storage helper before a demo fails the check.
