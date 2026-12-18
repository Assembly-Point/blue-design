# Enlarge image viewer toolbar icons

## Asked

Alex (screenshot): "fix icons in buttons should take more real estate they are way too small". The image viewer toolbar (prev/next, zoom, fit, 1:1, rotate, info, play, download).

## Plan

- [x] Find the viewer: packages/data/src/ImageViewer.tsx (icons are size-4 inside 36 px icon-only Buttons)
- [x] Enlarge the toolbar icons to size-6 (24 px), keep the 36 px button
- [x] Check the "1:1" text mark is scaled with the icons (text-sm)
- [x] Biome, typecheck, unit tests for the data package
- [x] Look at it in the demo page at phone and desktop widths
- [x] Changelog line, PR to main assigned to AldeRoberge (not merged)

## Decisions

- Change only ImageViewer, not the shared Button (it would resize every button in the site).
- Icon size 24 px in a 36 px target: clearly larger, still leaves 6 px around it.

## Files touched

- packages/data/src/ImageViewer.tsx
- CHANGELOG.md
- handoffs/2026-12-18-0310-claude-viewer-icons.md

## Changelog line

The image viewer's toolbar icons are larger and easier to see.
  fr: Les icônes de la barre d’outils de la visionneuse sont plus grandes et plus faciles à voir.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
