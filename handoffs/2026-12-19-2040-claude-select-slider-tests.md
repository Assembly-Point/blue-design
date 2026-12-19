# Select and Slider tests

## Asked

Alex (standing rules, 2026-12-19): finish the radio group, textarea, select, range and file input items with tests, docs and accessibility. Land on main, report in one line.

## Plan

- [x] Audit: RadioGroup, Textarea, Select, Slider, RangeSlider and FileInput are all on main already (landed by parallel sessions)
- [x] My own FileInput duplicate dropped; main's version kept
- [x] Add tests for Select and Slider, which had none
- [x] npm run check
- [x] Land on main

## Decisions

- Did not re-add FileInput, RangeSlider or the docs entry: main already has them.
- Left the two FileInput exports on main as they are (see Follow-up).

## Files touched

- packages/ui/src/Select.test.tsx (new)
- packages/ui/src/Slider.test.tsx (new)

## Changelog line

(none: test-only change)

## Retro

Duration: ~25 min; Verified how: vitest on the two files, npm run check; Wasted time on: building a FileInput that another session had just landed; Faster next time: check origin/main and the handoffs folder before building; Perfect? no; Follow-up: main exports FileInput twice (root FileInput.tsx and files/FileInput.tsx). Decide which one stays, then remove the other.
