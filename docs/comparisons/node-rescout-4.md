# node-rescout-4: Auto Subs Studio vs APDS node graph (/design/app/irrigation/)

Date: 2026-12-18. Scout: scout-22. Read-only; no data saved in either app.

## Reference

Phototech (vvd-photo-metadata, `http://127.0.0.1:7777`, already running, not started by me, not stopped). Studio opened via the `vvd-studio-open` flag, then the welcome steps dismissed. Shot: `tmp/scout22/ref-studio.png`.

What the reference has:
- Top toolbar: workflow name, File/Edit menu, Nodes, undo/redo, Run / Run node / Stop, zoom, Arrange, Validate.
- Graph canvas with coloured node headers per group, grouped boxes, a minimap in the corner.
- Right inspector: node name, count of nodes and connections, AI workflow assistant, collapsible sections (data types, shortcuts, cache).
- Bottom dock: IA (assistant), Problems (with count), Execution, Logs, Human review, To verify, Lexicon, History.
- Status bar with the job state.

## APDS live (/design/app/irrigation/)

Live build footer: `82a34fe`, a few merges behind origin/main (`936e64c9` is newest). Seen live:
- Desktop 1440: sidebar, title, workflow picker with name field, toolbar (File, Edit, Run, Run node, Stop, Undo, Redo), second row (Tidy graph, Fit, zoom in/out), shortcut hint line, legend (berries, crates, order, plan, reading, water), graph with pins and wires, minimap, inspector "Select a node to see its details." Bottom dock not visible.
- Phone 390: toolbar overflows to the right (Undo/Redo cut off), workflow name truncated "Irrigation and deli", the graph is small and clipped under the bottom tab bar.
- Dark: `tmp/scout22/live-dark.png` (not re-inspected).
- Console errors: 0 on all three shots.

From origin/main source (not verified live, the browser pane timed out twice):
- Pins with typed colours and shapes, refusal text on incompatible wires (`pinType`, `typeColor`, `refusalText`).
- Shift-drag marquee, Ctrl+A, Ctrl+C / Ctrl+V / Ctrl+D, Delete, Ctrl+Z / Ctrl+Y.
- Right-click and empty-canvas double-click action popups.
- Searchable node library (`AddNodePanel`, `filterLibrary`).
- Saved workflows: new, duplicate, rename, delete, export, import.
- Inspector and toolbar components exist (`NodeInspector`, `NodeToolbar`).

Not verified: 100 and 500 node performance (the "Stress test: N nodes" option exists in `catalog.field.ts`, but I could not select it headless: the orchard size control is not a native select). Keyboard flow, copy/paste, and undo were not exercised live.

## Gaps against the reference (top 3)

1. No bottom dock on live: no assistant, problems list, execution or logs tabs. This is the reference's main working surface. Pending tasks already cover the assistant prompt box and action chips; the dock is the merge-graph-bottom-dock ship task.
2. Phone toolbar overflows: Undo/Redo are cut off and the workflow name is truncated. The reference collapses these into a menu. Needs a filed fix.
3. No run-state feedback in the editor: the reference shows a status bar and per-node run state in the dock (Execution). APDS has `nodeStatus` in source, but it is not visible on the live shot.

## Verdict

**not yet**. Source covers most of the reference's editing features (typed pins, marquee, copy/paste, undo, library search, saved workflows). The live site lags, lacks the dock and assistant, and breaks on phone. Live interaction and the 100/500 node performance check still need a browser run.

## Tasks

- No new task filed: the open pending node tasks (assistant prompt box, action chips) and the ship task already cover the top gaps. Phone toolbar overflow is the one new item; file it when the next implementer picks up node-editor.

## Retro

- Duration: about 25 min. Live shots done with `shot.mjs`; the Browser pane timed out twice (navigate 300 s, then a policy check), which blocked live DOM probes.
- Wasted time: the Auto Subs Studio welcome flow took 5 tries to clear (seeded `vvd-studio-open` and `vvd-theme`, then clicked through the steps with an async eval).
- WISH: a headless shot flag that runs a sequence of clicks with waits and prints a JSON result from the page (the `--eval` result is not printed).
- WISH: a short note in docs/APPS.md on the Studio entry (`localStorage vvd-studio-open=1` then `/autosubs`) and the onboarding bypass keys.
- WISH: `scripts/launch-app.mjs` should print the Studio/irrigation URL per app, not only the root.
