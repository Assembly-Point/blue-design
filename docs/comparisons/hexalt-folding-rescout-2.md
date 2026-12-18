# Hexalt and Folding vs live APDS, round 2

Scouted by scout-19 on 2026-12-18, task `2026-12-18-scout-re-scout-hexalt-and-folding-vs-live-apds-round-2`.
Round 1: `folding.md`, `hexalt.md`.
Reference: Folding v6 (dev server 5173, build v6.2615, started from `Folding\v6` with `npm run dev`); Hexalt on 3000 (stopped after capture).
APDS: https://alderoberge.com/design/demo/pager/ and `/demo/lightbox/`, source `apds-parity\packages\ui\src`.

## Screenshots
- Hexalt: `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-18-scout-re-scout-hexalt-and-folding-vs-live-apds-round-2\ref-hexalt-rules.png` (still on the WebGL "Rendering..." splash)
- Folding home (Nouveautés dialog open): `...\ref-folding-home.png`
- APDS pager: `...\apds-pager.png`
- APDS lightbox closed: `...\apds-lightbox.png`; open attempt: `...\apds-lightbox-open.png` (the button click did not open the dialog, so the open state is not captured)

## Capability table

| capability | reference | APDS | gap |
| --- | --- | --- | --- |
| Colour picker: SV area, hue slider, hex field, suggestions, Escape closes only the popover | Folding `v6/src/ui/colorpicker-popover.ts` (334), `colorpicker-maths.ts` | `packages/ui/src/ColorPicker.tsx` (251), `colorMaths.ts` (87); Escape handled at line 107 | med (APDS covers the core; still missing eyedropper and recent colours, see below) |
| Colour picker eyedropper | Folding colour popover | none (grep for eyedrop, recent: no match) | med |
| Colour picker recent colours | Folding colour popover | none | low |
| Lightbox: wheel zoom, pinch, drag, buttons, +/- keys | none in Folding; Hexalt not reached | `packages/ui/src/Lightbox.tsx` (235), `zoom-model.ts` (86), Dialog-based | none (APDS has the richer set; open state still to be seen in a browser) |
| Pager: page nav with arrow keys, Home/End, PageUp/PageDown | no equivalent in Folding | `packages/ui/src/Pager.tsx` (104), shown on the live demo ("Page 1 of 6", first/prev/next/last) | none for the component; keyboard hints are text on the demo only |
| Guided wizard step flow | Folding `v6/src/ui/wizard.ts` (449), `wizardgallery.ts` (246), `wizardquick.ts` | `packages/ui/src/wizardState.ts` (state machine only); no wizard UI component, no gallery, no step bar | med |
| Assistant composer: ArrowUp history at caret edge, Escape hands keys back | Folding `v6/src/ui/chat-keys.ts` (155) | `packages/systems/src/assistant/AssistantUI.tsx` (no ArrowUp history found) | low (carried over from round 1) |
| Search box | not inspected in Folding this round | `packages/commands/src/SearchBox.tsx`, `PaletteParts.tsx` | not scouted |
| Hexalt game panels, mobile | not reached: `/` shows only a WebGL splash ("Rendering...") with no panels; `/play` needs WebGL | n/a | not scouted |

## Verdicts

- Lightbox: replace now. APDS has wheel, pinch, drag and buttons; nothing in Folding or Hexalt to lose.
- Pager: replace now. Component exists and the page nav is in use on the live demo.
- Colour picker: replace now for the SV/hue/hex/suggestions core. Not a downgrade. Add eyedropper and recents before Folding moves over (one task filed).
- Wizard: not yet. The state machine exists, the UI does not. Folding's gallery and step bar would be lost (one task filed).
- Assistant composer history: not yet (low). Carried over from round 1, filed at priority 3.
- Hexalt: nothing comparable could be captured headless (WebGL splash). Needs a non-WebGL screen or a WebGL-capable run before any verdict.

## Launch notes (for the orchestrator)
- `scripts/launch-app.mjs` `folding` entry uses `cwd: Folding` with `npm run dev`, but the repo root has no `package.json`. The app is in `Folding\v6`, whose `dev` script is `node tools/build.mjs --watch --serve --open` and picks its port. The launcher times out after 90 s with an empty log. Fix the entry (`dir: 'Folding\\v6'`, port handling) so the next scout does not lose 5 minutes.
- Folding's dev script opens a browser window on start (`--open`).
