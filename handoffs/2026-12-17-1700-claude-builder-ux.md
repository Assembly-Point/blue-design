# Builder UX pass and site link

## Asked

Connect the builder to the app; then use it and fix what is bad: drops land in the wrong place, no controls on selection, Ctrl+X missing, confusing UI, panels not resizable, layers should be a hierarchy on the right using the shared component.

## Plan

- [x] Run the builder and find the problems
- [x] Layers on the right with the shared Tree, panels resizable (SplitPane gets a vertical direction)
- [x] Ctrl+X, Ctrl+G, Ctrl+A, Tab; notice after add, copy, cut, paste
- [x] Selection chip with quick actions; drops centred on the real block size; click-add cascades
- [x] Side panel link to /design/builder/, back link in the builder toolbar
- [ ] Resize handles on the selected block (needs a width and height model)

## Decisions

- Layers reuse Tree (variant layers) from @blue-design/data; a flat list is rebuilt into the page tree and committed, so undo covers it.
- The builder imports the shared theme and maps its short token names onto it.

## Files touched

apps/builder/src (App, Layers, Canvas, Toolbar, store, styles), packages/ui/src/SplitPane.tsx, packages/data/src/Tree.tsx, apps/site/src/nav.tsx, i18n.ts

## Changelog line

See CHANGELOG.md top entry.

## Retro

Duration: ~1 h; Verified how: browser pane (layout, cut and paste, selection chip), biome, tsc; Wasted time on: synthetic drag does not fire HTML5 drag, used dispatched DragEvents; Faster next time: add a builder dev server to launch.json first; Perfect? no; Follow-up: resize handles, real drag test in a full browser
