# Label preview before print

## Asked

Parity loop task (storage): label preview before print. Show the label at its printed size with a Print button (icon) and an empty state.

## Plan

- [x] Read reference (storage LabelSnapshot / PrintPage); no label module in Blue Design
- [x] Add packages/systems/src/print (LabelPreview, messages catalog, variants, index)
- [x] Test: rendered text, size in mm, empty state, print click, printing state
- [x] biome, scripts/check.mjs, vitest
- [ ] Screenshot (light and dark, 1280 and 390)
- [ ] Changelog, commit, PR, ship task, taskq done

## Decisions

- Lives in @blue-design/systems (kit + catalog pattern), not packages/ui, because it is a print system.
- Size in CSS mm so the preview matches the printed size.
- Printing itself is out of scope: the app passes onPrint.

## Files touched

- packages/systems/src/print/LabelPreview.tsx, messages.ts, variants.tsx, index.ts, LabelPreview.test.tsx
- packages/systems/src/index.ts, packages/systems/src/variants.ts

## Changelog line

Labels can be previewed at their printed size, with a Print button and an empty state.
fr: Les étiquettes s'aperçoivent maintenant à leur taille d'impression, avec un bouton Imprimer et un état vide.

## Retro

Duration: ~30 min; Verified how: vitest, biome, scripts/check.mjs; Wasted time on: claimed three tasks by mistake (released two); Faster next time: claim one task only; Perfect? no; Follow-up: wire the preview into the storage app label flow.
