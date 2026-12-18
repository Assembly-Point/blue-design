---
id: 2026-12-18-implement-node-graph-inspector-side-panel-with-collapsible
kind: implement
app: node-editor
title: Node graph: inspector side panel with collapsible sections
priority: 2
budget_min: 30
attempts: 0
status: superseded
agent: 
created: 2026-12-18T00:36:44.359Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

# Node graph: inspector side panel with collapsible sections

Gap (high): the Auto Subs studio has a right column with the workflow name, counts (nodes and connections), an AI assistant box, "Types de données", "Raccourcis" and "Cache" sections. APDS NodeEditor has no side panel.
Reference: `...\apds-parity\tmp\parity\2026-12-18-scout-re-scout-node-editor-live-design-demo-graph-vs-a\ref-autosubs-1280-light.png` (right column). Reference code: `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata\src\vvd_photo\web\static\autosubs-studio.js`.

Files: packages/charts/src/NodeEditor.tsx (add an optional `inspector` slot, do not hard-code content), packages/ui for collapsible sections and SplitPane (resizable per the project rules: use SplitPane from @apds/ui).

Acceptance:
- NodeEditor accepts `inspector?: ReactNode`; without it the layout is unchanged (existing tests still pass).
- With the demo passing a panel showing node and wire counts, the counts match graph.nodes.length and graph.edges.length (test).
- On phones (under 768 px) the panel stacks under the canvas, not beside it (screenshot at 390 light).
- Sections are collapsible with a button labelled for screen readers, and state is kept in the URL or localStorage (follow project rule).
Verify: biome, vitest on touched files, screenshots at 1280 and 390.

## Log

## Retro
