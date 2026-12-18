---
id: 2026-12-17-implement-node-graph-multi-select-marquee-copy-paste
kind: implement
app: node-editor
title: Node graph: multi-select, marquee, copy/paste
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-8
created: 2026-12-17T23:14:48.276Z
claimed: 2026-12-17T23:37:31.890Z
heartbeat: 2026-12-17T23:40:29.337Z
deadline: 2026-12-18T00:07:31.890Z
pr: https://github.com/Assembly-Point/apds/pull/47
completed: 2026-12-17T23:47:21.314Z
---

Series 2/5 for the Blue Design NodeEditor: multi-select, marquee, copy/paste/duplicate.

Gap: NodeEditor.tsx has no selection state. Reference: autosubs-studio.js (shift 12 hits, marquee, copySelection, pasteClip, duplicateSelection, deleteSelection).

Do: in packages/charts/src/NodeEditor.tsx add selection state (click, shift-click toggles, drag on empty canvas draws a marquee that selects nodes inside it). Ctrl+A selects all, Ctrl+C / Ctrl+V / Ctrl+D copy, paste and duplicate the selection with offset, Delete removes the selection. Keep undo working through the existing commit history. Put the pure selection helpers (selectInRect, pasteGraph with id remap) in graphModel.ts with tests.

Acceptance: unit tests for selectInRect and pasteGraph (ids remapped, internal edges kept, external edges dropped). Screenshot of the demo (`#nodes-calm` on the components page, or the local build) with 3 nodes selected, saved to tmp/ and checked at 390 px and dark.
Files: packages/charts/src/NodeEditor.tsx, packages/charts/src/graphModel.ts, graphModel.test.ts. Keyboard shortcuts must be listed in the on-screen hint, not a paragraph.

## Log

## Retro

Shipped selection, marquee (Shift-drag, since plain drag pans), Ctrl+A/C/V/D, Delete, shortcut hint; 3 helper tests plus 61 charts tests, tsc clean. Visual proof NOT captured: Playwright script timed out on the demo page. WISH: a shot.mjs option to scroll to and select a component by heading, and a --shift click option.
