# Inspector: section count, section menu, 44px phone targets

## Asked
Task `2026-12-18-implement-inspector-section-count-ellipsis-menu-44px-phone` (impl-77): per-section count badge, per-section ellipsis menu (reset section, expand all, collapse all), 44px tap targets on phones for rating stars and footer stepper chevrons.

## Plan
- [x] worktree `apds-inspector-count` from origin/main, npm ci
- [x] countFilled in inspector-model.ts (+ tests)
- [x] section header: filled/total badge, KebabMenu (touch, 44px)
- [x] onResetSection prop, wired in InspectorDemo (restores the saved values of that section)
- [x] stars and stepper buttons 44px at max-md (phones)
- [x] i18n fr + en (Data.Inspector.Section.*)
- [x] Inspector.test.tsx (counts, reset outcome, no reset item without handler)
- [x] proof shots at 1280 and 390, light and dark, menu open
- [ ] changelog, checks, PR, ship task

## Decisions
- Count badge = fields holding a value (boolean: only when true). Inspector has no saved values, so "changed" is not computed.
- Menu uses the project's `KebabMenu` (commands), not `Dropdown` (ui). `Dropdown` is inline markup inside the scroll area and got cropped at 390 wide. KebabMenu renders through FloatingMenu (fixed, clamped). Added a `touch` option (44px) to KebabMenu, default unchanged.
- Star and stepper hit areas use `max-md:size-11`: 44px on phones only, desktop unchanged. Stars spread out on phones (gap grows with the 44px box, visual star stays 16px).
- "Reset section" appears only when the caller passes `onResetSection`.

## Files touched
- packages/data/src/Inspector.tsx, InspectorSection.tsx, inspector-model.ts, inspector-model.test.ts, Inspector.test.tsx, catalog.ts, demos/componentDemos.tsx
- packages/commands/src/ContextMenu.tsx (touch option)
- CHANGELOG.md, this file

## Changelog line
Each inspector section shows how many of its fields are filled (2/4), has a menu with Reset section, Expand all and Collapse all, and its header, star rating and stepper buttons are 44 px square on phones so they are easy to tap.
  fr: Chaque section de l’inspecteur affiche combien de ses champs sont remplis (2/4) et a un menu avec Rétablir la section, Tout déplier et Tout replier. Son en-tête, les étoiles de note et les boutons de navigation font 44 px sur téléphone pour être faciles à toucher.

## Retro
Duration: about 20 min. Verified how: Vitest (13 tests), tap rects with getBoundingClientRect at 390 (all 44x44), four shots. Wasted time on: the first version used Dropdown, which cropped the menu in the scroll area; switched to KebabMenu. Before values were derived from classes (stars 20x20, chevrons 32x32), not measured on origin/main. Faster next time: a menu-in-scroll-area rule in the role doc. Perfect? no. Follow-up: Dropdown has the same clipping inside scroll containers.
