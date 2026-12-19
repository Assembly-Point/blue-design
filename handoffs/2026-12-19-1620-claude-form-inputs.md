# Build APDS form input components

## Asked

Round 2 of APDS (thread "Build APDS form input components", project Autobots): build the radio group, select, file input and range and textarea gaps from the audits (docs/swarm/APDS_SWARM_REPORT.md: "No Select / Radio / Tooltip / Popover", raw `<select>` at about 20 sites). Tests, docs and accessibility. Land on `main` under the standing authorization.

## Plan

- [x] Read AGENTS.md, CLAUDE.md, handoffs and audits
- [x] npm ci, baseline npm run check green
- [x] Built RadioGroup, Select and FileInput with tests on this branch
- [x] Merged origin/main: RadioGroup and Select (#266) and FileInput (packages/ui/src/files) plus RangeSlider had already landed on main
- [x] Dropped my duplicates and restored the shared files to main's versions
- [ ] PR #268 (handoff only) to main, merge when green, report one line

## Decisions

- Main already has the form controls this task asked for, so my duplicates are not merged. This branch adds only this handoff.
- Textarea and Slider existed before this task, and main now has RangeSlider too. Their remaining audit gaps are for a later task.
- The duplicates came from building before checking main. Checking origin/main for the component name first is the lesson.

## Files touched

- handoffs/2026-12-19-1620-claude-form-inputs.md

## Changelog line

None: no product change from this task. The controls it looked at are already on main.

## Retro

Duration: about 45 min; Verified how: npm run check green on the merge with main (1,368 files, 2,198 tests) before dropping my code; Wasted time on: building RadioGroup, Select and FileInput before checking main, which already had all three. Faster next time: git fetch and grep origin/main for the component name before writing it. Perfect? no; Follow-up: visual check of the form controls at 390 px and 1280 px, light and dark; Textarea and Slider audit gaps.
