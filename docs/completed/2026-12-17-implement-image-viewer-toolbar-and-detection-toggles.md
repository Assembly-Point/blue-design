---
id: 2026-12-17-implement-image-viewer-toolbar-and-detection-toggles
kind: implement
app: phototech-live
title: Image viewer toolbar and detection toggles
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-43
created: 2026-12-17T23:58:28.875Z
claimed: 2026-12-18T01:42:57.517Z
heartbeat: 2026-12-18T01:48:54.348Z
deadline: 2026-12-18T02:12:57.517Z
pr: https://github.com/Assembly-Point/apds/pull/87
completed: 2026-12-18T01:49:32.899Z
---

# Image viewer toolbar and detection layer toggles
Reference: `ref-editor-loaded.png`: floating toolbar (move, crop, zoom 100 percent, auto-enhance) and checkboxes Visages (5), Choses (1), OCR (1) over the image.
Goal: packages/charts or packages/data new ImageViewer shell: image fit, floating toolbar with icon buttons and tooltips, and a toggle row with counts for overlay layers. Only the shell and the toggle state (controlled props), no real detection.
Files: new packages/data/src/ImageViewer.tsx and packages/data/src/image-view-model.ts (zoom clamp, layer toggle), tests for the model.
Acceptance: model tests (zoom clamp 0.1 to 8, fit resets, layer toggle is pure); demo screenshot light and dark at 1280 and 390 px; every button has an icon and an aria-label.

## Log

- 01:48 checks running, then commit and PR
- 01:48 PNGs taken light/dark 1280, 390; reviewing
- 01:46 viewer model+tests, ImageViewer, demo route /demo/image-viewer wired; checking
- 01:43 worktree created, npm ci started
## Retro

Built model+tests and ImageViewer with toolbar, layers, demo route; kept own shell (Lightbox has no toolbar slot). Would check the task body against the lead brief first (they differed). WISH: a taskq show-brief command that prints the body and the comparison section in one call; a shot.mjs --focus shortcut for keyboard proof.
