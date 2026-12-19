# Tooltip and Popover primitives

## Asked

Add Tooltip and Popover to packages/ui, move placement.ts from feedback to ui, gallery entries, replace one ad hoc case.

## Plan

- [x] Move placement.ts and its tests to packages/ui; feedback imports from @blue-design/ui
- [x] placeFloating (flip, clamp) added to placement.ts
- [x] Popover.tsx and Tooltip.tsx with tests
- [x] Gallery docs and demos in docs.controls.tsx
- [x] ColorPicker uses Popover
- [ ] Browser look check (owner screenshots)

## Decisions

- Popover trigger is a render function (Button takes no ref prop); the anchor is a wrapper span.
- Portal goes inside the open modal dialog when the trigger sits in one, else body: a modal makes the rest of the page inert.
- Tooltip shows on :focus-visible only (a mouse click does not pin it), not on touch, no animation.
- Bell left as is (bigger); ColorPicker was the smaller swap. Gantt role=tooltip not touched.
- feedback/package.json now lists @blue-design/ui (it already imported it).

## Files touched

packages/ui/src/{placement,Popover,Tooltip,ColorPicker,index}, tests, packages/feedback/{package.json,src/Bell.tsx}, apps/site/src/gallery/docs.controls.tsx, CHANGELOG.md

## Changelog line

Tooltips and popovers: a new Tooltip and Popover; the colour picker uses it.
  fr: Infobulles et fenêtres flottantes : nouvelles infobulle et panneau flottant; le sélecteur de couleur l’utilise.

## Retro

Duration: ~30 min; Verified how: vitest, tsc, biome, check scripts; Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: package-lock.json needs the feedback -> ui dependency line (run npm install --package-lock-only); look check; migrate Bell, Gantt and title= attributes.
