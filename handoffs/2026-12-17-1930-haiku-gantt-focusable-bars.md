# Gantt: focusable bars, tooltip, select

## Asked

Parity task 2026-12-17-implement-gantt-focusable-bars-tooltip-select (impl-19): make each Gantt bar a focusable button that selects the task and shows a tooltip (title, dates, percent) on hover and focus.

## Plan

- [x] Bar becomes a native button, onSelectTask on click
- [x] Tooltip via group-hover / group-focus-within (no reusable Tooltip exists in packages/ui)
- [x] Tests: click selects, tooltip content
- [x] Tailwind @source for packages/data (classes were missing from CSS)
- [x] Screenshots 1280 and 390, light and dark

## Decisions

- Tooltip is a CSS-only span, no new state; reuses packages/ui-free approach.
- aria-label now "Title, start / end, percent" (tests query updated).
- Tooltip can be cropped by the timeline's horizontal scroll at 390 px; the user scrolls to see it.

## Files touched

- packages/data/src/Gantt.tsx
- packages/data/src/Gantt.test.tsx
- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line

Timeline bars are buttons: a click or Enter selects the task, and a tooltip shows its title, dates and progress on hover or keyboard focus.
fr: Les barres de l’échéancier sont des boutons : un clic ou la touche Entrée sélectionne la tâche, et une info-bulle affiche son titre, ses dates et son avancement au survol ou au focus clavier.

## Retro

Duration: ~15 min; Verified how: vitest Gantt.test (7 pass), tsc clean, check.mjs ok, build + screenshots at 1280/390 light/dark; Wasted time on: Tailwind @source miss (classes silently absent); Faster next time: grep built CSS for new classes before screenshotting; Perfect? no; Follow-up: keyboard Tab focus ring not screenshotted; tooltip edge crop on phones.
