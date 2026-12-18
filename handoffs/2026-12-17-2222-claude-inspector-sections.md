# Inspector: sections, rating, footer actions

Asked: parity task 2026-12-17-implement-inspector-sections-rating-footer-actions (phototech-live re-scout), task id inspector-sections.

## Plan
- [x] pure model inspector-model.ts + tests
- [x] InspectorSection.tsx (rating, footer)
- [x] Inspector.tsx: controlled sections, expand all / collapse all, rating, actions
- [x] fr/en keys, changelog line
- [ ] demo screenshots 1280 and 390, light and dark
- [ ] PR + ship task

## Decisions
- Section stays in Inspector.tsx (FieldControl is there; moving it would create an import cycle).
- Save and Revert are disabled when not dirty; Save is last in DOM order.
- 390 px: the inspector is already full width (w-full below md).

## Files touched
packages/data/src/inspector-model.ts, inspector-model.test.ts, InspectorSection.tsx, Inspector.tsx, catalog.ts, demos/componentDemos.tsx, CHANGELOG.md

## Retro
Duration: ~30 min. Verified: vitest model tests, biome, check-layers, tsc.
Faster next time: the task body and the lead brief disagreed on sections (Description, Tags, Location, Camera, People); a single source would save time.
Perfect? no. Follow-up: the Description/Tags/Location/Camera/People sections are demo data only, not wired to a real record.
