# Select and Combobox

## Asked

APDS swarm, iteration 2: the parity matrix found no Select or Combobox in @blue-design/ui, and ten files use bare `<select>` with their own styling.

## Plan

- [x] Select: styled native select with label, error, icon, placeholder, options or children
- [x] Combobox: type-to-filter listbox (APG combobox pattern, aria-activedescendant)
- [x] Tests for both (9), export, gallery demos
- [x] Screenshots light, dark, phone (list flips above the field when there is no room below)
- [ ] Changelog, PR, merge (after #244, which this branch builds on)

## Decisions

- Select stays native: phone pickers, typeahead and forms come free and beat a custom listbox.
- Combobox list is position: fixed from the input's rectangle, rendered inline (no portal), so it escapes scroll clipping and still works inside a modal dialog.
- Branched from agent/tooltip-popover (#244) to reuse placeFloating; lands after it.

## Files touched

- packages/ui/src/Select.tsx, Combobox.tsx (+ tests), index.ts, apps/site/src/gallery/docs.controls.tsx

## Changelog line

New Select and Combobox fields: the same look as text fields, with type-to-filter for long lists.
  fr: Nouveaux champs Select et Combobox : même allure que les champs texte, avec filtrage à la frappe pour les longues listes.

## Retro

Duration: 45 min; Verified how: vitest ui + site docs (294 pass), tsc, check.mjs, screenshots at 1280 light/dark and 390 dark; Wasted time on: phone screenshot, getByRole by name timed out on the lazy demo (use input[role=combobox]); Faster next time: scroll past the h3 with mouse.wheel before waiting; Perfect? no; Follow-up: move the ten bare `<select>` (data, automations, charts, audio, builder) to Select, one package per PR.
