# Node workflow editor: Auto Subs (vvd-photo-metadata) vs Blue Design

Scout: scout-3. Task: 2026-12-17-scout-node-workflow-editor-auto-subs-vs-blue-design.
Status: partial. The reference app did not launch (see Blockers). Comparison is source-level for the reference, and source plus a live look at the components page for Blue Design.

## Screenshots
- Blue Design components page (desktop, dark, phone): `tmp/parity/2026-12-17-scout-node-workflow-editor-auto-subs-vs-blue-design/blue-design-components.png`, `blue-design-components-dark.png`, `blue-design-components-390.png`
- Blue Design node editor: the `#nodes-calm` anchor did not scroll to the editor; a welcome tour dialog covers the page. No node editor screenshot yet.
- Reference: `ref-photo-home.png` in the same folder is a connection-refused page, not the app. No reference screenshot.

## File paths
- Reference: `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata\src\vvd_photo\web\static\autosubs-studio.js` (341 KB, the whole node editor and workflow UI), `autosubs-editor.js` (subtitle timeline, player, lines list), `autosubs-panels.js` (lexicon, review panels). Tab shell: `src\vvd_photo\web\static\index.html` line 3857 (`#tab-autosubs`).
- Blue Design: `packages\charts\src\NodeEditor.tsx` (387 lines), `graphModel.ts` (pure model: connect, cycle check, undo/redo, fitView, detailAt, wirePath, topoOrder), `NodeMinimap.tsx`, `NodeToolbar.tsx`, `ZoomPan.tsx`, `zoom.ts`, catalog entry `packages\charts\src\variants.ts` (id `nodes-calm`), export `packages\charts\src\index.ts`.

## Capability table

| Capability | Reference (Auto Subs studio) | Blue Design NodeEditor | Gap |
| --- | --- | --- | --- |
| Pan, zoom (ctrl+wheel, pinch, +/-), fit | Yes | Yes (ZoomPan, fitView) | none |
| Semantic zoom (dot, title, full) | Not seen as a named feature | Yes (`detailAt`) | Blue Design ahead |
| Wires with bezier and obstacle routing (`wireRoute`, `groupObstacles`) | Yes, routes around groups | Bezier only (`wirePath`) | med |
| Pins typed, coloured, with icon per data type | Yes (`typeColor`, `typeIcon`) | Pins present, no type colour or icon | high |
| Loop-safe connect | Yes (`reaches`, `wireError`) | Yes (`wouldCycle`) | none |
| Port compatibility and error message | Yes, with reason text (`wireError`, "Port inconnu") | Returns reason string only, no UI for it | med |
| Multi-input rule (`multiple`) | Yes | Not seen | low |
| Select one, multi-select (shift), marquee | Yes (shift 12 hits, marquee 3) | Not in NodeEditor (no select state except aria) | high |
| Copy, paste, duplicate | Yes (`copySelection`, `pasteClip`, `duplicateSelection`) | None | high |
| Delete | Yes | Yes (Delete/Backspace) | none |
| Undo and redo | Yes, with a history panel, "revenir avant" per step (`histRender`, `histRestore`) | Yes, cap 100, no history list | med |
| Add node from a library (drag, double click, search) | Yes (`libraryItems`, `addNode`, search) | None in NodeEditor | high |
| Context menus (canvas, node, edge, socket) | Yes (`canvasMenu`, `nodeMenu`, `edgeMenu`, `socketMenu`, right click) | None | high |
| Insert node on an edge | Yes (`insertOnEdge`) | None | med |
| Replace node | Yes (`replaceNode`) | None | med |
| Groups (group, ungroup, collapsed group rect) | Yes (`groupSelection`, `renderGroups`) | None | med |
| Auto layout | Yes (`autoLayout`) | None | med |
| Inspector panel for the selected node (fields, ports, dropdowns) | Yes (`renderRight`, `fieldHtml`, `portsHtml`) | None (the editor is a viewer with no side inspector) | high |
| Live validation and per-port issue badges, broken edge blink | Yes (`validateNow`, `issuePorts`, `renderIssueBadges`, `blinkBroken`) | None | high |
| Run and status per node, progress, failed nodes | Yes (`applyStatus`, `runGraph`, `pollRun`, `failedNodes`) | None | high |
| Workflows list and save/load/rename, templates | Yes (`loadWorkflows`, `setGraph`, `template`) | None | high |
| Bypass node (toggle) | Yes (`toggleBypass`) | None | low |
| Clipboard export and import of graphs | Yes (`exportGraphFile`, `chatImportFile`) | None | low |
| Minimap | Mini map exists (`renderMini`), rough | Yes (`NodeMinimap`) | Blue Design ahead |
| Keyboard: Tab between nodes and pins, Enter to wire | Partial (`onKey`) | Yes (documented in header) | Blue Design ahead |
| Accessibility labels | Few | Yes (aria-label on nodes and pins) | Blue Design ahead |
| Persisted draft and view (`persistDraft`, `persistView`) | Yes | None | med |
| Assistant that edits the graph (chat) | Yes (`openChat`, `chatSend`) | None | low for now |
| Review and diff of a graph (`diffHtml`, `df-ins`, `df-del`) | Yes | None | low |
| Light and dark, phone width | Dark in reference; phone not checked | Tokens-based, not checked at phone width here | unknown |

## Verdict
Blue Design NodeEditor is a good viewer with clean pure models and tests (`graphModel.test.ts`). It is not yet a workflow editor. The reference is a full editor (add, select, copy, context menus, inspector, validation, run status, workflows). Replacing Auto Subs with the current Blue Design NodeEditor would be a clear downgrade. The gap is high, and the path is the series in the implement tasks.

## Blockers
- `launch.bat` of vvd-photo-metadata (`launch.ps1`) stopped on a prompt: "Do you want to kill the old process?" for an existing server lock (`server_lock.py`). The run had no stdin, so it failed with EOF. Port 7777 is not listening. I did not kill anything (the lock holder is another process; listeners on 8000 and 5000 belong to others).
- Fix for next time: launch with `VVD_SERVER_PORT` set to a free port, or a launcher flag that says "reuse or start", not a prompt. Scouts need that flag to be non-interactive.
