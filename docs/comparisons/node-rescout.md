# Node editor re-scout: Blue Design /design/demo/graph vs Auto Subs studio (phototech)

Task: 2026-12-18-scout-re-scout-node-editor-live-design-demo-graph-vs-a (scout-16). Read-only: nothing saved, run or imported in phototech. Welcome and onboarding flags were seeded in localStorage only (`vvd-welcome-deck-seen`, `vvd-beta-disclaimer-dismissed`) to get past first-run dialogs.

Screenshots in `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-18-scout-re-scout-node-editor-live-design-demo-graph-vs-a\`:

- ref: `ref-autosubs-1280-light.png`, `ref-autosubs-1280-dark.png`, `ref-autosubs-390-light.png` (nav menu open at 390), `ref-autosubs-390-dark.png`
- Blue Design: `blue-design-1280-light.png`, `blue-design-1280-dark.png`, `blue-design-390-light.png`, `blue-design-390-dark.png`

Reference route: `http://127.0.0.1:7777/autosubs` (Video et audio > Sous-titres auto, group "media" in `vvd-photo-metadata/src/vvd_photo/web/static/index.html`, studio in `autosubs-studio.js`).
Blue Design route: `https://alderoberge.com/design/demo/graph` (sample in `packages/charts/src/demos/componentDemos.tsx:278`, component `packages/charts/src/NodeEditor.tsx` 394 lines, `NodeMinimap.tsx`, `graphModel.ts`, `zoom.ts`).

## Verdict

Blue Design is a clean graph canvas. The Auto Subs studio is a working tool. At 1280 Blue Design lacks the whole chrome around the canvas: no run controls, no status, no inspector, no bottom panel, no file menu. At 390 it is worse: the canvas is about 150 px tall after the page header, nodes collapse to dots with no labels, and the footer overlaps the canvas. Keyboard wiring (Tab, Enter, Delete, Escape, Ctrl+A/C/V/D) is a real strength that the reference only partly matches.

## Capability table

| capability | reference (Auto Subs) | Blue Design | gap |
| --- | --- | --- | --- |
| Mobile canvas size | Canvas fills the width, nodes readable, tabs below | Canvas ~150 px tall at 390, fit view shows dots only, footer overlaps the canvas | high |
| Toolbar | Workflow name, Fichier/Édition menu, Nœuds toggle, undo/redo, history, Lancer, Lancer le nœud, Arrêter, zoom, fit | Undo, redo, zoom in, zoom out, fit (icons only, no labels) | high |
| Run controls and node run state | Lancer, Lancer le nœud, Arrêter; status dot on nodes | None | high (already queued: node-editor run-state task) |
| Bottom tabbed panel | IA, Problèmes (count badge), Exécution, Logs, Revue humaine, À vérifier, Lexique, Historique | One "Problems" line under the graph in the demo | high (already queued: bottom panel tabs task) |
| Inspector side panel | Workflow stats (nodes, connections), AI assistant, data types, shortcuts, cache, collapsible sections, right column | None | high (new task) |
| File menu, export, import | Fichier/Édition menu, Exporter, Importer | None | med (new task) |
| Auto-layout | "Ranger le graphe" | None | med (new task) |
| AI assistant prompt and chips | Prompt box plus chips: Trouver les problèmes, Ranger le graphe, Exporter, Importer, Oublier | None | low (new task, UI only, no model call) |
| Node cards | Coloured header bar, title, typed port dots, small status row | Grey header, label, plain pins (no type colours) | med (already queued: node cards task) |
| Minimap | Bottom-right overview with coloured node chips | `NodeMinimap.tsx` exists, but not visible on the 1280 demo screenshot | med (already queued: chrome task; verify why it does not show) |
| Background | Dotted grid | Plain | low (already queued: chrome task) |
| Keyboard | Shortcut list in inspector | Tab, Enter wire, Delete, Escape, Ctrl+A/C/V/D, shift-drag select, aria-labels on nodes and pins | Blue Design ahead on keyboard, behind on discoverability (no shortcut list) |
| Dark mode | Dark canvas, dark panels, status colours kept | Works, both themes readable at 1280 | low |
| Node library ("Nœuds" toggle) | Toggle present | Not opened in this scout | unverified, not filed |
| Performance with 100+ nodes | Not measured | Not measured | unverified, not filed |

## Tasks filed

Only gaps not already pending. Existing pending tasks covering node editor: node cards, bottom panel tabs, chrome (grid, minimap, toolbar), run state and problems/logs tabs.

- New: mobile canvas height, labels and footer overlap (priority 1)
- New: inspector side panel with collapsible sections (priority 2)
- New: file menu with export and import of the graph JSON (priority 2)
- New: auto-layout action ("Ranger le graphe") (priority 2)
- New: assistant prompt and action chips, UI only (priority 3)

## Retro

- Would do differently: check `taskq list pending` before walking the reference, the node-editor work was already half queued. Set seed flags with `--init` before the first load, not click-through dialogs.
- Phototech dialogs: the Passer/Plus tard click chain did not reliably dismiss the welcome; localStorage seeding did.
- Did not measure performance or the node library. Next scout should do both.

## Wishes

WISH: a `shot.mjs --init` default that seeds every first-run flag for phototech, so reference scouts skip dialogs.
WISH: `taskq list pending --app node-editor` filter so scouts see overlaps fast.
