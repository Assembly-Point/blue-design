# Gantt phone layout (390 px)

## Asked
Parity task gantt-phone-layout (docs/completed in apds-parity): at 390 px the timeline is cropped with no scroll cue. Stack labels above bars, add an edge fade.

## Plan
- [x] Narrow layout below 600 px: title above bar, row 44 px (Gantt.tsx)
- [x] Edge fade cue when columns are hidden (Fade, data-cue)
- [x] Tests: narrow stacking order, wide sticky column, cue on scroll (Gantt.test.tsx)
- [x] Visual proof at 390 and 1280, light and dark (tmp/)
- [x] Touch rule fix: global button min-height 44 px covered the 20 px bars

## Decisions
- Narrow mode uses the scroller width (ResizeObserver), not a media query, so the chart reacts to its own box.
- min-height: 0 is inline, not a class: the unlayered touch rule in packages/ui/src/responsive.css beats utility classes. Applies to bar buttons on every width (touch only).

## Files touched
- packages/data/src/Gantt.tsx
- packages/data/src/Gantt.test.tsx
- CHANGELOG.md

## Changelog line
Phone timeline: name above bar, edge fade for hidden columns.

## Retro
- Duration: about 25 min.
- Verified how: 10 Vitest tests in Gantt.test.tsx, tsc full, scripts/check.mjs, screenshots at 390 and 1280 light and dark, DOM probe with Playwright.
- Wasted time on: the classes did not apply (cascade layers), found only by probing computed heights.
- Faster next time: probe computed styles before the first screenshot.
- Perfect? no. Follow-up: the wide layout bars also get min-height 0 now; check on a real phone.
