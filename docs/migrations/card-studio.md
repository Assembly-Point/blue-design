# Card Studio (Folding v6) to Blue Design

Card Studio has **not** been migrated; its code is unchanged. The bar for the migration is no visible and no behavioural change. Sources are under `Folding/v6/src/ui` unless noted.

## Before starting

- Card Studio is plain DOM, SVG and Three.js. Blue Design components are React. Migrate in two steps:
  1. Swap logic for the framework-free modules (no React needed): `createPanelRouter`, `scrubbedValue` / `snapToStep` / `arrowValue`, the tool rail model, `createViewCube`.
  2. Mount React islands pane by pane (status bar, rail, inspector, tree), with the store exposed through `useSyncExternalStore`.
- Tailwind 4 and `@blue-design/tokens` are needed for the React components. Set `data-skin="folding"` on the root and map `data-theme="light"` to the Blue Design `data-mode`. Card Studio's other skins (`css/skins.css`) have no Blue Design equivalent yet.
- Publishing: `@blue-design/*` packages are private; decide between a git dependency, a workspace link or a registry.
- Take before and after screenshots of every row below (`npm run preview -- . --shots`, `npm run mobile-shots`).

## Piece by piece

| Card Studio | Blue Design | Status | Remaining gap |
| --- | --- | --- | --- |
| Tokens, `css/app/01-base-theme-header.css` | tokens skin `folding` | Partial | `--p3`, `--t3`, `--sel-bg` aliases, category colours, shadows and `--laser` have no token |
| Outliner, `hierarchy*.ts` | `Tree` (data) | Partial | F2, Delete and Ctrl+D now reported; copy and paste, multi-select actions, mechanism auto-expand, per-row kind icons and row toolbar to add in the app |
| Layers, `backgroundpanel-layers.ts` | `Tree variant="layers"` | Ready | Map card layers to `TreeNode` |
| Inspector, `shapespanel*`, `buildinspector*`, `panels*` | `Inspector` + `ScrubField` | Partial | `Inspector` does not use `ScrubField` for numbers yet; accordion groups and `sliderlimits` stay app-side |
| Number field, `fields.ts` | `ScrubField` | Ready | Help tooltips with range and default text; switch field maps to `Switch` |
| Tool rail, `shapetools-rail.ts` | `ToolRail` | Ready | Shape icons (`vvd-icons`) passed by the app; R, O, U keys bound by the app; mode toggles and colour swatch go in `footer`; the Move / Rotate switch under the arrow needs an item slot |
| Design page, `kit/kitdesign.ts` | `ToolRail`, `ToolOptionsBar`, `Tree`, `Inspector` | Partial | No shared selection, resize and turn surface for flat artwork |
| 3D view, `viewport*.ts` | `Viewport3D`, `Scene` (three) | Gap | Card scene, fold playback, picking, framing and fly camera stay app-side |
| Shape, window and block gizmos, `*gizmo*.ts` | `TransformGizmo` | Gap | Card Studio draws SVG handles with snapping and warnings; `TransformGizmo` looks and behaves differently. Keep the app's gizmos |
| View cube, `gizmo.ts` | `ViewCube`, `createViewCube` (three) | Ready | Pill icons are lucide, not `vvd-icons`; the app keeps the remembered projection (`folding.proj3d`) and placement |
| Angle readout, `main-statusbar.ts` | `StatusBar` chip, `DragReadout` | Ready | |
| Status bar, `main-statusbar.ts` | `StatusBar` | Ready | Build stamp, deploy loader and update chip: check `Footer` and `useAppStatus` |
| URL routing, `route.ts` | `createPanelRouter` | Ready | Use `createPanelRouter({ marker: 'folding-route' })`; `startProjectId` and `slugify` stay app-side |
| Dialogs, `*dlg*.ts` | `Dialog` (ui), `Confirm` (feedback) | Partial | Compare backdrop, width, header and footer order per dialog |
| Context menu, `ctxmenu.ts` | `ContextMenu` (commands) | Partial | Card Studio passes command ids; write an adapter from its registry |
| Mobile sheets and bottom nav, `main-mobile.ts`, `phone*.ts` | `Sheet` (feedback), shell | Partial | "Sheet keeps the card visible", phone tools and haptics to verify |
| Splitters and dock, `layouts*.ts`, `panelgrips*.ts`, `docktabs.ts` | `SplitPane`, `SidePanel`, `LineTabs` | Partial | Saved layout presets have no counterpart |
| History, `historypanel.ts` | `useHistory`, `UndoToolbar` | Partial | Snapshot list with previews and compare stays app-side |
| Colour picker, `colorpicker*.ts` | `ColorPicker` | Partial | Project colour source to wire; compare the popover |
| Toasts, `main-toast.ts` | `ToastHost` | Partial | Card Studio shows one toast at a time |
| Tooltips, skeletons, empty states | `Tooltip`, `Skeleton*`, `EmptyState` | Ready | |
| Shortcuts, `shortcuts/registry.ts` | commands shortcut panels | Partial | Port the definitions |
| Header and app icon | shared app header (owned by the Laser redesign work) | Pending | The app icon is larger than the logotype |

## Suggested order

1. Skin and framework-free modules.
2. Status bar and view cube (self-contained, easy to compare).
3. Number fields and tool rail.
4. Tree and layers, then the inspector.
5. Dialogs, context menu, sheets.

## Rules carried over from `Folding/docs/DESIGN.md`

- The work is the product: the viewport gets the room, chrome stays neutral.
- One home per action, plus a shortcut. Controls show only where they act.
- No layout shift: reserve space, fix the width of values that change while dragging.
- Colour means state: blue primary, green ok, amber warning, red stop.
- Reversible beats confirm: delete offers Undo.
- Each warning once, in one place; errors are plain sentences naming the fix.
- Phone is its own layout: one view at a time, sheets that keep the work visible, 44 px targets.
- Every panel and dialog has a URL.
- Stacking scale: viewport 0, panels 10, sheets 40, header 50, menus 60, modal 100, context menu 200, toast 300.
