# Gantt zoom and pan (parity task 2026-12-18-implement-gantt-zoom-pinch-and-drag-pan-like-vvd-calendrie)

Agent: impl-20 (haiku). Branch: agent/gantt-zoom-pan.

## Asked

Gantt in @blue-design/data: wheel and pinch zoom anchored on the pointer, drag pan from empty space, zoom in / zoom out / fit buttons, as in vvd-calendrier.

## Plan

- [x] Pure helpers in gantt-model.ts (fit, clamp, anchored scroll, nearest preset)
- [x] Tests in gantt-zoom.test.ts
- [x] Gantt.tsx: continuous dayPx, wheel + pinch zoom, pan, buttons (icons, aria-label via t())
- [x] fr and en catalog keys
- [x] vitest, biome, tsc, scripts/check.mjs
- [x] Screenshots at 1280 and 390, light and dark, zoomed in

## Decisions

- The API did not have a dayWidth prop, so the dayWidth state starts from the URL zoom preset. Props unchanged.
- Presets (day, week, month) are clamped up to the fit width, so the whole range stays visible. Month does nothing when the range is wide. Intended.
- Ctrl plus wheel still steps the presets (existing test).
- Quarter-day bar snapping from vvd-calendrier is NOT ported (not in the task list).

## Files touched

- packages/data/src/Gantt.tsx
- packages/data/src/gantt-model.ts
- packages/data/src/gantt-zoom.test.ts
- packages/data/src/catalog.ts
- CHANGELOG.md

## Changelog line

Timeline (Gantt): zoom with the mouse wheel or a pinch around the pointer, zoom in, zoom out and Fit buttons, and drag empty space (or middle button) to pan.

## Retro

- Duration: about 35 min (budget 30).
- Verified how: vitest (gantt-zoom, gantt-model, Gantt tests, 32 pass), tsc 0 errors, scripts/check.mjs ok, screenshots /design/demo/data/.
- Wasted time on: tokenade output folding hid file content on Read; a port (5191) owned by another session served a stale build.
- Faster next time: serve on the port `serve` reports, and confirm the bundle string before screenshotting.
- Perfect? no. Follow-up: quarter-day snap; pan and pinch not tested in a real browser on touch hardware.
