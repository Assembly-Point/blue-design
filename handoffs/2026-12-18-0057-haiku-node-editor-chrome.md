# Node editor chrome: grid, minimap, toolbar

Asked: dot-grid canvas, minimap (drag to pan), toolbar with Run, Run node, Stop, Undo, Redo, Fit, Zoom in/out, icons and fr/en labels. Task: node-editor-chrome (apds-parity).

Base: origin/main (PR #58 merged 2026-12-18 00:26Z).

Plan
- [x] NodeToolbar: labelled buttons, run controls only when handlers given
- [x] NodeGrid.ts: dot grid following view.x/y/k
- [x] NodeMinimap: pointer capture drag, inline right/bottom (Tailwind bottom-2 was not generated)
- [x] NodeEditor props onRun, onRunNode, onStop, runStatus
- [x] catalog fr/en keys, GraphDemo wires run handlers (status says no node runs: demo)
- [x] build, check, tsc, biome, screenshots 1280 and 390 light

Decisions
- Run handlers are props, not an executor: the demo shows an honest "no node runs" status.

Files touched
- packages/charts/src/NodeToolbar.tsx, NodeGrid.ts (new), NodeMinimap.tsx, NodeEditor.tsx, catalog.ts
- apps/site/src/demo/GraphDemo.tsx, apps/site/src/i18n.ts
- CHANGELOG.md

Changelog line: node graphs grid, minimap drag, labelled toolbar (added).

Retro
- Duration: about 25 min. Verified: check.mjs, tsc, biome, build, PNG 1280 light and 390 light. Not run: dark PNGs, Vitest (no new logic).
- Perfect? no. 390 minimap sits under the page footer (pre-existing overlap, separate task).
