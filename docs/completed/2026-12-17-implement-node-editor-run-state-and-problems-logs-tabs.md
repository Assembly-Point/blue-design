---
id: 2026-12-17-implement-node-editor-run-state-and-problems-logs-tabs
kind: implement
app: phototech-live
title: Node editor run state and problems/logs tabs
priority: 2
budget_min: 30
attempts: 0
status: superseded
agent: 
created: 2026-12-17T23:58:29.212Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

# Node editor: run state, Lancer, problems and logs tabs
Reference: `ref-autosubs.png` (Sous-titres auto): toolbar Lancer / Lancer le noeud / Arreter, bottom tabs IA, Problemes (count), Execution, Logs, Revue humaine, A verifier.
APDS: packages/charts/src/NodeEditor.tsx (394 lines already has pan, zoom, minimap, undo).
Goal: props for node status (idle, running, done, error) drawn as a colour-only ring plus icon, toolbar buttons Lancer and Arreter emitting callbacks, and a bottom tab strip with a problems count. Tabs are presentational; the parent supplies content.
Files: packages/charts/src/NodeEditor.tsx (split out toolbar to a new file if over 400 lines), new packages/charts/src/node-status.ts (pure status to style mapping).
Acceptance: test that status mapping covers all four states and that the problems count is shown only when > 0; demo shows a graph with one error node in light and dark; no existing NodeEditor test breaks.

## Log

## Retro
