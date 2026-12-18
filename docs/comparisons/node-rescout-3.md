# Re-scout 3: Auto Subs node studio (vvd-photo-metadata) vs live APDS /design/demo/graph

Task: 2026-12-18-scout-re-scout-node-editor-round-3-live-apds-vs-auto-s. Scout: scout-20. Date: 2026-12-18.
Reference: http://127.0.0.1:7777/ (already UP, not started or stopped by me). Read only. Path: Video et audio > Sous-titres auto (`--eval` click on `[data-tab=tab-autosubs]`). Voice overlay waited out with `--wait-gone "de la voix" --timeout 150000`.
APDS: https://alderoberge.com/design/demo/graph (live, built 1 minute before the shot).

## Evidence
Folder: `tmp/parity/2026-12-18-scout-node-rescout-3/`
- Reference: `ref-home.png` (1280 light, workflow "Sous-titres standard", 12 nodes, right panel with assistant, bottom tabs), `ref-dark.png` (1280 dark), `ref-390.png` (phone: tab menu open over the editor, workflow panel cramped below).
- Reference context menu: attempt failed (`--contextmenu` selector not matched); not captured.
- APDS: `apds-1280.png` (light), `apds-dark.png` (dark), `apds-390.png` (phone), `apds-key-tab.png` (after Tab, Tab, ArrowRight from load).
- Not done: 100-node stress (no stress option in the demo, see below), reference right-click menus, reference keyboard, reference copy/paste/marquee on screen (read-only rule, and the reference has no safe way to test without editing).

## Capability table

| Capability | Reference (Auto Subs) | APDS /demo/graph (live) | Gap |
| --- | --- | --- | --- |
| Desktop canvas size at 1280x800 | Canvas fills the height left after the toolbar, bottom dock under it | Canvas about 270 px tall after header, toolbar (2 rows), hint line; nodes are tiny | high |
| Phone 390 width | Editor is not usable either: tab menu covers it, workflow panel columns squeeze to 3-word lines, tabs cut ("Problème") | Stacks; canvas about 300 px tall, toolbar wraps to two rows, inspector pushed below, nodes cut off at the edge | high (APDS is cramped, ref is worse; bar is "as good", so still a gap for the canvas) |
| Node card content | Title, type, status, inputs and outputs with labels and values | Title, status dot, one small grey pill; node text is about 8 px and unreadable at 1280 | high |
| Typed pins (colour and icon per type) | Yes | Pins are dots, no type colour or icon | high |
| Bottom dock with tabs (IA assistant, Problèmes count, Exécution, Logs, Revue humaine, À vérifier, Lexique, Historique) | Yes, with a count badge on Problèmes | No dock: problems are a list under the graph; no run log tab, no history tab | high |
| Right panel per selection and per graph | Graph summary (nodes, links), assistant input, data types, shortcuts, cache | Inspector shows "Select a node to see its details" only, empty column 200 px wide | med |
| Undo history with step list and restore | "Historique" tab, restore per step | Undo/Redo buttons only, cap 100, no list | med |
| Toolbar | Run, Run node, Stop, Undo/Redo, history, zoom, fit, fullscreen | Run, Run node, Stop, Undo, Redo, fit, zoom in/out, File and Edit menus, workflow select, new, duplicate, rename, delete, save, export | APDS has more menus; ref has more run controls. Parity on basic ops, med on run |
| Light and dark | Dark works, contrast OK | Dark works, contrast OK, nodes readable on dark | none |
| Stress: 100 nodes | Not tested (reference has no stress option either) | No stress sample in `apps/site/src/demo/graphSample.ts` (one 12-node sample). Cannot test on the live demo without importing JSON, which I did not do | unknown, must measure |
| Keyboard | Partial (`onKey`) | Tab, Tab, ArrowRight from page load changed nothing visible (`apds-key-tab.png` is byte-identical to `apds-1280.png`). Keyboard entry into the canvas is not discoverable | med |
| Keyboard shortcuts hint | Raccourcis panel | Hint line above canvas: "Shift-click or Shift-drag: select, Ctrl+A ..." | APDS ahead on discoverability of shortcuts, reference has a full panel |
| Minimap | Rough | Present, overlaps the canvas bottom edge at 1280 | low |

Already pending in the queue and not filed again: assistant prompt box and action chips (`node-graph-assistant-prompt-box-and-action-chips`, p3), auto layout and "Ranger le graphe" (`node-graph-auto-layout-action-ranger-le-graphe`, p2).

## Harsh notes
- The APDS demo is a viewer with a few buttons, not an editor at the reference level. A user of Auto Subs would notice the lost bottom dock, the typed pins and the readable node text on day one.
- Canvas height is the first thing a user sees: at 1280x800 the graph gets about a third of the screen. Fix before anything else.
- The phone layout is cramped but does stack. The reference phone is also poor, so this is not a day-one loss against the reference on phone, but the bar is "as good or better" and a 300 px canvas is not good.
- Keyboard: no focus ring was visible after Tab. Users with a keyboard cannot tell where they are.

## Verdict
NOT YET. Replace Auto Subs with APDS graph now would be a downgrade (no dock, no typed pins, unreadable node text, small canvas).

## 5 biggest remaining gaps (ranked)
1. Canvas height and layout at 1280: canvas gets a third of the screen. (filed: `2026-12-18-implement-graph-canvas-fills-the-viewport-height-on-deskto`, p1)
2. Phone 390: canvas 300 px, toolbar two rows, inspector below the fold. (filed: `2026-12-18-implement-graph-on-phone-full-width-canvas-and-inspector-a`, p1)
3. Bottom dock with tabs: problems with count, run log, history, assistant. (filed: `2026-12-18-implement-graph-bottom-dock-with-tabs-problems-run-log-his`, p2)
4. Typed pins: colour and icon per data type, port error reason shown on the pin. (filed: `2026-12-18-implement-typed-pins-colour-and-icon-per-data-type-with-th`, p2)
5. Stress: no 100-node sample, FPS and pan cost unmeasured. (filed: `2026-12-18-implement-graph-stress-sample-100-nodes-measured-pan-and-z`, p2)
Also noted, not filed: undo history list with restore per step (p3, after the dock lands), keyboard focus ring (fold into item 1 review).

## Retro-facing
- `--contextmenu` needs a selector that exists; `[class*=graph]` did not match on the reference. Use `--eval` to find the canvas selector first.
- `--wait-gone "Chargement de la voix"` does not match; use `"de la voix"` (see the phototech round 3 note).
