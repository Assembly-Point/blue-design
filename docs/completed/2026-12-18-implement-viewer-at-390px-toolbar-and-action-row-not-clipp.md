---
id: 2026-12-18-implement-viewer-at-390px-toolbar-and-action-row-not-clipp
kind: implement
app: grading
title: viewer at 390px: toolbar and action row not clipped (Phototech viewer)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: orch
created: 2026-12-18T05:54:38.369Z
claimed: 2026-12-18T06:20:18.031Z
heartbeat: 2026-12-18T06:20:18.031Z
deadline: 2026-12-18T06:50:18.031Z
pr: 182
completed: 2026-12-18T06:20:18.432Z
---

Gap (high on phone): the APDS viewer `/design/app/grading/` is cramped at 390 px. In the 390 px screenshot the toolbar overflows (the zoom and fit buttons are cut at the right edge, the last button shows only "1"), the photo is small with a large empty gap above and below, and the Apply/Revert action row is cut off by the bottom footer and tab bar.

Reference: vvd-photo-metadata viewer (`/gallery`, click a photo; the viewer toolbar stays on one line and the photo fills the width). Evidence: tmp/parity/phototech-rescout-4/apds-grading-phone-844.png versus ref-gallery-phone.png.

APDS files: the viewer toolbar and detection-box component (search packages/*/src for "viewer" and "toolbar"; catalog.ts entry for the viewer); the Bleuet grading page in apps/site.

Do: at widths under 600 px, collapse the toolbar into a wrapping row of icon-only buttons with an overflow menu (never cropped text), make the image fill the width, and keep the action row above the footer (safe-area padding).

Acceptance: screenshot `/design/app/grading/` at 390x844 with no element clipped (a check that every toolbar button's bounding box lies inside the viewport), saved as PNG, plus a Playwright or Vitest DOM test for the bounding-box rule.

## Log

## Retro

covered by PR 182 (viewer toolbar wraps at 390, verified live 3 rows no clipping)
