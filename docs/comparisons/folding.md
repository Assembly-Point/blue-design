# Folding (Card Studio, v6) vs Blue Design

Scouted by scout-2 on 2026-12-17, task `2026-12-17-scout-folding-vs-blue-design`.
Reference: `C:\Users\demersa\Documents\GitHub\Folding\v6` (dev on 5173, build v6.2615).
Blue Design: https://alderoberge.com/design/ and `/design/demo`, source `packages/*`.

## Screenshots
- Reference light: `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-17-scout-folding-vs-blue-design\ref-home.png`
- Reference mobile: `...\ref-home-mobile.png`
- Reference dark: `...\ref-home-dark.png`
- Blue Design components demo: `...\blue-design-demo.png`
- Blue Design demo mobile: `...\blue-design-demo-mobile.png`

Observed on Folding: 3D card viewport with a build toolbar (Boîte, Extruder, Porte, Découpe), a hierarchy panel, an inspector with sliders and number fields, a chat/assistant tab, a "Nouveautés" dialog with a full changelog, an undo/redo pair, a bottom timeline with fold slider. Console errors: 0.

## Capability table

| capability | reference (Folding) | Blue Design | gap |
| --- | --- | --- | --- |
| Colour picker (SV area, hue, hex, eyedropper, recents, palette suggestions, Escape closes only the picker) | `v6/src/ui/colorpicker.ts` (148), `colorpicker-popover.ts` (334), `colorpicker-maths.ts` (94) | none. `packages/tokens/src/ThemePicker.tsx` only picks themes | high |
| Slider with keyboard and value text | `v6/src/ui/sliderlimits.ts`, number+range inspector rows | `packages/ui/src/Slider.tsx` (81), arrows/Home/End/PageUp/PageDown, `aria-valuetext` | none (Blue Design equal or better) |
| Context menu (roving focus, submenus, Escape restores focus) | `v6/src/ui/ctxmenu.ts` (101) | `packages/commands/src/ContextMenu.tsx` (256), roving focus, submenus | none (Blue Design better) |
| Assistant / chat composer (history with ArrowUp/Down at the caret edge, Escape hands keys back to the app, limits, error copy, turns) | `chat-keys.ts` (155), `chat-composer.ts`, `chat-turns.ts`, `chat-error-copy.ts`, `chat-limits.ts`, `chatpanel.ts` | `packages/systems/src/assistant/AssistantUI.tsx` (276), `store.ts`, `persist.ts`, no ArrowUp history and no Escape hand-back found | med |
| Guided wizard (step flow, field pick, foldbar, status) | `v6/src/ui/wizard.ts` (449), `wizard-*.ts`, `wizardgallery.ts` (246), `wizardquick.ts` | none. `packages/commands/src/HistoryPanels.tsx` is undo history only | med |
| 3D block gizmo (drag handles on a box in the 3D view) | `v6/src/ui/blockgizmo.ts` (128), `blockgizmo-drag.ts`, `blockgizmo-session.ts`, `blockgizmo-geometry.ts` | `packages/three/src/Picker.tsx`, `Viewport3D.tsx` (179) have picking, no transform gizmo found | med |
| Build toolbar on a 3D model (cut, extrude, door, openings, snap) | `buildtools*.ts` (311 for the main file), `buildinspector.ts` (120) | none | low (domain specific, Blue Design should provide only the generic pattern) |
| Changelog dialog ("Nouveautés") with a full journal | in-app dialog plus full journal, shown on start | `packages/feedback` has toasts, undo, error blocks. No "what is new" dialog found | low |
| Dialog footer with primary action last, close button placed far away | Folding is consistent | `packages/ui/src/Dialog.tsx` with `footer` prop | none |
| Theme and dark mode | yes, `theme` tokens, `contrast-audit.ts` | `packages/tokens`, skins, light/dark, mint accent | none |
| Mobile layout | `mobile-shots` tool exists in v6 | responsive.css, SplitPane stacks on phones | to verify on Folding, not scouted in depth |

## Summary
- Biggest gap for a user of Folding: the colour picker. Blue Design has no component to replace the Folding popover (priority 1).
- The wizard and the 3D block gizmo are the next largest gaps (priority 2). The build toolbar stays in Folding (domain code), only the generic gizmo and step-flow patterns should move to Blue Design.
- Blue Design is already better on sliders' keyboard support and context menus. Keep those as they are.

## Reference paths
- Colour picker: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\colorpicker-popover.ts`, `colorpicker-maths.ts`
- Chat keys: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\chat-keys.ts`
- Wizard: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\wizard.ts`, `wizardgallery.ts`
- Gizmo: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\blockgizmo-drag.ts`

## Blue Design paths
- `C:\Users\demersa\Documents\GitHub\apds\packages\ui\src\Slider.tsx`, `Dialog.tsx`, `catalog.ts`
- `C:\Users\demersa\Documents\GitHub\apds\packages\commands\src\ContextMenu.tsx`
- `C:\Users\demersa\Documents\GitHub\apds\packages\systems\src\assistant\AssistantUI.tsx`
- `C:\Users\demersa\Documents\GitHub\apds\packages\three\src\Viewport3D.tsx`, `Picker.tsx`
- `C:\Users\demersa\Documents\GitHub\apds\packages\tokens\src\ThemePicker.tsx`

## Caveats
- Only the desktop light, mobile, and dark home state was captured. Editor states (colour popover open, wizard steps, gizmo drag) were read from code, not clicked. Verify with the implementer before relying on exact behaviour.
- Mobile layout of Folding was not inspected beyond the screenshot.
