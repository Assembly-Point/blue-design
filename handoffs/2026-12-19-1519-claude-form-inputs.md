# Form input components (radio group, textarea, select, range, file)

## Asked

Alex (standing rules, 2026-12-19): next APDS round from the audit backlogs includes the radio group, textarea, select, range and file input components. Validate, land on main, report in one line.

## Plan

- [x] RadioGroup: already on main (agent/radio-group-merge), nothing to do
- [x] Textarea: exists; merged PR 246 (uncontrolled counter test)
- [x] Select + Combobox (+ Tooltip/Popover it carried): merged PR 250, resolved docs.controls.tsx conflict keeping both lists
- [x] RangeSlider: two native ranges on one track, rangeMath.ts pure rules, tests
- [x] FileInput: Button opens the hidden native input, pickFiles.ts (type, size, count, dedupe), tests
- [x] Docs: docs.fields.tsx (controls file is past 400 lines), registry
- [x] npm run check, land on main

## Decisions

- Range = two-thumb RangeSlider; the single Slider already existed.
- A thumb stops at the other one (minus minGap) instead of pushing it.
- FileInput is controlled and has no built-in strings; sizes use Intl units (kB / ko).
- Landed directly on main per Alex's standing authorization of 2026-12-19 (overrides the CLAUDE.md PR rule).

## Files touched

- packages/ui/src/RangeSlider.tsx, rangeMath.ts, RangeSlider.test.tsx, theme.css, responsive.css, index.ts
- packages/ui/src/files/FileInput.tsx, pickFiles.ts, FileInput.test.tsx, index.ts
- apps/site/src/gallery/docs.fields.tsx, registry.ts

## Changelog line

See CHANGELOG.md top line (range slider and file field).

## Retro

Duration: ~30 min; Verified how: vitest on new files, npm run check; Wasted time on: shallow clone refused merges; Faster next time: fetch --deepen before merging branches; Perfect? no; Follow-up: not looked at in a browser from the cloud session (see OPEN.md).
