# App inventory and migration matrix

## Asked

Alex: run the Blue Design swarm; inventory every app, build the migration matrix, improve APDS. Earlier rounds could not read the app repositories.

## Plan

- [x] Ten Haiku audits against the real app folders on the PC
- [x] Count controls, UI packages and built sizes per app
- [x] Write docs/swarm/ECOSYSTEM.md with order and ledger
- [ ] Nested popover fix, branch agent/nested-popover, lands after PR 244 and 250
- [ ] Replace raw selects in Webcam, MicrophonePanel, WatchedFolder, RuleForm and History once PR 250 lands (ready on local branch agent/form-controls, commit 9e8aaae)

## Decisions

- Dropped my own Select, RadioGroup, Tooltip and Popover: PR 241, 244 and 250 cover the same ground and add Combobox.
- Numbers come from tracked files with a text search, so they show where to look, not an exact count of controls.

## Files touched

- docs/swarm/ECOSYSTEM.md

## Changelog line

None: no product change.

## Retro

Duration: 1 h 35; Verified how: counts run by script, packages read from package.json; Wasted time on: building four controls that another swarm opened at the same time; Faster next time: list open pull requests again right before building, not only at the start; Perfect? no; Follow-up: vvd-* apps and management are not inventoried.
