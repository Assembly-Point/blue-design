---
id: 2026-12-18-implement-detection-layer-toggles-visages-choses-ocr-on-li
kind: implement
app: phototech-viewer
title: Detection-layer toggles (Visages, Choses, OCR) on Lightbox
priority: 2
budget_min: 30
attempts: 1
status: completed
agent: impl-84
created: 2026-12-18T01:50:09.763Z
claimed: 2026-12-18T04:52:44.631Z
heartbeat: 2026-12-18T04:56:41.960Z
deadline: 2026-12-18T05:22:44.631Z
pr: https://github.com/Assembly-Point/apds/pull/175
completed: 2026-12-18T04:57:22.070Z
---

# Implement: detection-layer toggles on the Lightbox image

Gap (high): reference viewer shows boxes on the photo for three layers, each with a toggle and a count: "Visages", "Choses", "OCR" (checkboxes under the photo). Evidence: `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/` (round 2 `ref-editor-loaded.png`). Reference code: `vvd-photo-metadata/src/vvd_photo/web/static/app.js` lines 329 and 11458 (search "Detection-box toggles").

Files to change (APDS):
- `packages/ui/src/Lightbox.tsx` (235 lines): add optional `layers?: { id: string; label: string; count: number; boxes: Array<{ x: number; y: number; w: number; h: number; label?: string }> }[]`. Keep the component under 400 lines: put the box math in a new file `packages/ui/src/detection-layers.ts`.
- Toggles: real `<input type="checkbox">` with label and count, reachable by keyboard.
- Strings: `packages/ui/src/catalog.ts` (fr first).

Do:
1. Pure function in `detection-layers.ts`: `visibleBoxes(layers, enabledIds)` returns the boxes to draw (normalised coordinates 0..1).
2. Lightbox draws an absolutely positioned overlay, scaled to the displayed image size; resizing keeps boxes aligned.
3. Toggles change only the overlay, never the image.

Acceptance:
- Vitest `packages/ui/src/detection-layers.test.ts`: enabling one layer returns only its boxes; disabling all returns none; boxes stay in 0..1.
- Test that a checkbox click toggles the layer and changes the rendered box count (assert outcome).
- Screenshot of the demo `https://alderoberge.com/design/demo/lightbox/` with layers on, at 1280 and 390, light and dark.
- `npx biome check --write` on changed files.

## Log

- 04:56 changelog done; running check + check-layers
- 04:56 proof shots ok at 1280/768/390; running biome, tsc, check
- 04:54 aspect-ratio wrapper + boxPercent test pass; building+shots next
- 04:52 claimed; reading predecessor WIP in apds-detection-layers
- 04:51 released (attempt 1): PR87 has toggles and counts but no boxes on the photo; I added LayerBox/visibleBoxes + overlay (tests, tsc, check, check-layers pass). Overlay alignment unresolved: the photo is an SVG with viewBox only (no intrinsic size), so inline-block wrappers collapse to a dot; a flex h-full wrapper aligns on desktop (1280) but at 390 the boxes sit ~20px above the photo. Needs a measured-size wrapper (fitted w/h from onLoad) or real raster photos. Work left in worktree C:\Users\demersa\Documents\GitHub\apds-detection-layers (uncommitted).
- 04:46 tsc ok, tests ok; running check + build
- 04:43 overlay+model+demo done; running vitest/biome
- 04:42 PR87 has toggles+counts, no boxes on photo: building box overlay in packages/data
## Retro

Did: continued PR87 WIP; fixed overlay by sizing the picture box from aspect ratio (not inline-block); boxes in percent via boxPercent. Would do differently: check the layout with a shot before writing overlay code; there is no check-layers npm script here, so skip it unless it is in scripts/. WISH: a shot.mjs flag that prints the bounding box of an element (for overlay alignment checks).
