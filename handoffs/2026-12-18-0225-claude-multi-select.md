# Multi-select and layer customizing in the builder

## Asked

Alex: "allow multi selection in builder", then "make hierarchy/layer panel of design builder page show rich children and allow customizing".

## Plan

- [x] Store: selection list, toggle, select all, group delete, duplicate, nudge, group drag
- [x] Canvas: Shift/Ctrl click, outline per selected block, group drag
- [x] Layers: icon per kind, detail for custom names, double-click rename
- [x] Tests for the store (selection.test.ts)
- [ ] Browser check of canvas outlines (not run, see Retro)

## Decisions

- Builder is apps/builder (Blue Design), not Blue List.
- Primary block stays in `selected` so the inspector is unchanged.
- Ctrl+C, Ctrl+X, Ctrl+V and the bracket keys still act on the primary block only.

## Files touched

- apps/builder/src/store.ts, App.tsx, Canvas.tsx, Layers.tsx, catalog.ts, selection.test.ts
- packages/data/src/Tree.tsx, tree-model.ts (optional icon, detail, onRename, click event; additive)
- CHANGELOG.md

## Changelog line

Builder: Shift-click or Ctrl-click adds blocks to a selection, and the layers panel shows icons and renames on double-click.

## Retro

- Duration: about 1 hour.
- Verified how: vitest (builder and data packages, 189 tests), tsc, biome on changed files.
- Wasted time on: a browser check where palette clicks nested blocks, so it did not test multi-select.
- Faster next time: seed a project through the store, not the palette, for browser checks.
- Perfect? no.
- Follow-up: check canvas outlines and group drag in the browser at narrow and wide widths; copy, cut and bracket keys do not act on the whole selection yet.
