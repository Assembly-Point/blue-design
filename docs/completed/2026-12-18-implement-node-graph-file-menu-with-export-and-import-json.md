---
id: 2026-12-18-implement-node-graph-file-menu-with-export-and-import-json
kind: implement
app: node-editor
title: Node graph: file menu with export and import JSON
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-42
created: 2026-12-18T00:36:44.565Z
claimed: 2026-12-18T01:41:14.574Z
heartbeat: 2026-12-18T01:49:51.167Z
deadline: 2026-12-18T02:11:14.574Z
pr: https://github.com/Assembly-Point/apds/pull/88
completed: 2026-12-18T01:50:38.819Z
---

# Node graph: file menu with export and import (JSON)

Gap (med): the reference has a Fichier/Édition menu with Exporter and Importer. APDS NodeEditor has no way to save or load a graph.
Reference: `...\ref-autosubs-1280-light.png` (top-left menu, bottom-panel chips "Exporter", "Importer").

Files: packages/charts/src/graphModel.ts (add `serializeGraph` and `parseGraph`, validate with Zod if the package already uses it), packages/charts/src/NodeEditor.tsx (menu button with Exporter and Importer items), reuse the existing dialog and toast from packages/feedback.

Acceptance:
- Round trip: parseGraph(serializeGraph(g)) equals g for the demo graph (unit test).
- parseGraph rejects a file with a wire to a missing node, with a message in fr and en (test checks the error key, not the sentence).
- Export downloads a .json file named after the graph; import shows a confirm dialog before replacing the current graph (no silent overwrite; undo restores it).
- Menu items have icons and keyboard access (Enter opens, Escape closes).
Verify: biome, vitest for graphModel, one manual export and import in the demo at 1280 with screenshot.

## Log

- 01:49 screenshots taken, reviewing
- 01:47 file menu, graphIO, catalog, tests written; running checks
- 01:41 worktree ready, npm ci started
## Retro

Would do: check the existing WorkflowBar export/import in NodeToolbar first (overlap). Skipped Rename and Export PNG (SVG only), and no unit test for the menu component. WISH: shot.mjs --click-text needs the lang-matched label; a single lang flag would save a retry.
