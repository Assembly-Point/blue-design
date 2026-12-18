---
id: 2026-12-18-implement-node-graph-assistant-prompt-box-and-action-chips
kind: implement
app: node-editor
title: Node graph: assistant prompt box and action chips (UI only)
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-112
created: 2026-12-18T00:36:45.217Z
claimed: 2026-12-18T08:24:36.949Z
heartbeat: 2026-12-18T08:25:51.143Z
deadline: 2026-12-18T08:54:36.949Z
pr: https://github.com/Assembly-Point/apds/pull/210
completed: 2026-12-18T08:29:16.942Z
---

# Node graph: assistant prompt box and action chips (UI only)

Gap (low): the reference has a prompt box ("Décrivez un changement...") and chips: Trouver les problèmes, Ranger le graphe, Exporter, Importer, Oublier. APDS has no equivalent. This task is the UI shell only: no model call, no network.
Reference: `...\ref-autosubs-1280-light.png` (bottom panel IA tab and right column box).

Files: packages/charts/src/NodeEditor.tsx or a new small file packages/charts/src/NodeAssistant.tsx (keep under 400 lines).

Acceptance:
- Chips run existing actions only: "Trouver les problèmes" lists problems from graphModel (wire type mismatch, cycles); "Ranger le graphe" depends on the auto-layout task, so hide that chip until it exists (do not ship a control that does nothing).
- Submitting the prompt box with text does nothing except show an empty-state hint: no model call, no fake answer (test that no fetch is made).
- Labels in fr and en from the i18n file, not hard-coded.
- Empty, loading-free, error states designed (no problems: "Aucun problème" / "No problems").
Verify: biome, vitest for problem-finding function, screenshot at 1280 light and dark.

## Log

## Retro

Assistant tab reused NodeEditorPanel tabs; kept chips to real panel actions. Did not reach the 390 sheet for proof: shot.mjs needs a reachable selector for the dock strip. WISH: shot.mjs flag to open a dock tab by URL and scroll inside a sheet.
