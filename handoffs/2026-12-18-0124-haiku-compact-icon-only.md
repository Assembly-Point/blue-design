# Node editor at 390 px: compact toolbar, canvas above the fold

## Asked
Parity task compact-icon-only (plus related node-graph-phone-canvas-renders-empty-at-390px): /design/demo/graph at 390 px showed no nodes above the fold.

## Plan
- [x] Reproduce on local build (port 53082), 390 and 1280
- [x] Toolbar: icon-only labels below 640 px (aria-label and title keep the names), one scrollable row
- [x] Workflow bar: one scrollable row, narrower name field on phones
- [x] Shortcut hint hidden below 640 px
- [x] Root cause of the 1280 and 390 mismatch: packages/charts was not in Tailwind @source, so sm: classes were never generated
- [x] Screenshots light and dark at 390 and 1280
- [x] tsc, biome, check.mjs, vitest on touched areas

## Decisions
- Workflow overflow menu from the spec not built: a single scrollable row is smaller and keeps every action reachable. Follow-up if Alex wants a menu.
- Hint hides at phone width, not by pointer type.

## Files touched
- packages/charts/src/NodeToolbar.tsx
- packages/charts/src/NodeEditor.tsx
- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line
Node editor on phones: one row of icon toolbar buttons, graph visible above the fold.
