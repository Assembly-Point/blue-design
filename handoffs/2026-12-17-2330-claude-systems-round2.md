# Systems round 2 (14 Haiku agents)

## Asked

"Buildable ones": finish the Systems leaves that need no keys or backend decisions.

## Plan

- [x] 14 slices, one agent each
- [x] Wire History to real profile changes, add nav entry, check in browser
- [x] Mark verified leaves done (19)
- [ ] Browser check of autosave, licenses, brand PNG, show-ids overlay

## Decisions

- History records profile changes (device) and restore writes back to the profile store.
- Delete cloud data not shipped: worker data is global with no per-user auth.

## Files touched

history model and page, profileStore, shell data receipt, splash and guard, idb save target, share-pages, blog markdown, licenses script, entity-sync-link, incidents, shortcuts undo, showIds.

## Changelog line

Done.

## Retro

Duration: about 30 min; Verified how: vitest, tsc, build, browser on /history; Wasted time on: key naming rules found late; Faster next time: tell agents the Area.Section.Item key rule; Perfect? no; Follow-up: OPEN.md
