# Form inputs: roadmap rows and check

## Asked

Alex (standing auth, 2026-12-19): finish the radio group, textarea, select, range and file input items with tests, docs and accessibility. Fix the APDS package build and versioning. Land on main, report in one line.

## Plan

- [x] Audit: RadioGroup, Textarea, Select, RangeSlider and FileInput exist on main, with tests and gallery demos (docs.controls.tsx, docs.fields.tsx)
- [x] Audit: `npm run check` passes on main, including the package budget and version contract
- [x] Add roadmap rows for the five inputs, each naming an existing test file
- [x] npm run check
- [ ] Land on main

## Decisions

- No component code changed: the gap was roadmap coverage, not missing components.
- Roadmap rows point at existing tests, so `check-requirements` can verify them.

## Files touched

- site/roadmap.json
- handoffs/2026-12-19-2050-claude-form-inputs-roadmap.md

## Changelog line

(none: roadmap and docs only, no product change)

## Retro

Duration: ~15 min; Verified how: npm run check on a fresh clone of main (exit 0); Wasted time on: rebuilding components that another session had already landed; Faster next time: read handoffs/ and grep the roadmap before building; Perfect? no; Follow-up: a11y audit items in APDS_SWARM_STATE.md (focus return, live regions) remain open.
