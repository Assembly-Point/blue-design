# Node graph: multi-select, marquee, copy/paste

## Asked

Parity task `2026-12-17-implement-node-graph-multi-select-marquee-copy-paste` (impl-8): selection, marquee, copy/paste/duplicate in NodeEditor.

## Plan

- [x] selection helpers and tests in graphModel.ts
- [x] NodeEditor: selection, marquee, Ctrl+A/C/V/D, Delete, shortcut hint
- [x] vitest (charts package, 61 pass), biome, tsc (clean)
- [ ] visual proof: demo selection screenshot not captured

## Decisions

- Marquee is Shift+drag on empty canvas, not plain drag, because plain drag already pans (ZoomPan). Shift-click toggles.
- selectInRect selects nodes that touch the rectangle, not only fully inside it.
- A multi-selection is not moved together yet (drag moves one node).

## Files touched

- packages/charts/src/graphModel.ts, graphModel.test.ts, NodeEditor.tsx, catalog.ts
- CHANGELOG.md, this handoff

## Changelog line

Node editor multi-select, marquee, copy/paste (see CHANGELOG.md).

## Retro

- Visual proof not captured: Playwright script timed out waiting on the demo page.
- Background bash with a python heredoc hung; use Edit/Write for text files.
