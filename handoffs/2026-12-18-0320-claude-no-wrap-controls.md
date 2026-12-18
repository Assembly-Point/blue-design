# Buttons and controls never wrap their label

## Asked

"prefer using more horizontal space than wrapping. ALWAYS fix ALL instance of this aberration" (screenshot: the Menu dropdown "Actions" trigger had its chevron under the label).

## Plan

- [x] Find the root cause (Button label span wrapped; Dropdown put the chevron inside that span)
- [x] Button: whitespace-nowrap on the button itself
- [x] Dropdown: label and chevron in one inline-flex row
- [x] Global rule for every other control (native buttons, role=button/tab/menuitem/option, summary) in the base layer of tokens.css
- [x] Look at it in a browser at 1280 and 360 px, many routes

## Decisions

- One global rule in `@layer base` with `:where()` (zero specificity) instead of editing every component: a component that really holds a paragraph opts back in with `whitespace-normal`.
- Chose nowrap over shrinking: a control grows sideways before it takes a second line.

## Files touched

- packages/ui/src/Button.tsx, packages/ui/src/Dropdown.tsx, packages/tokens/src/tokens.css, CHANGELOG.md

## Changelog line

Buttons, tabs and menu triggers keep their label and icon on one line instead of wrapping.
  fr: Les boutons, onglets et déclencheurs de menu gardent leur libellé et leur icône sur une seule ligne au lieu de passer à la ligne.

## Retro

Duration: 25 min; Verified how: built the site, Playwright on 13 routes at 1280 and 360 px, line-count check on every control, ui and tokens vitest; Wasted time on: guessing the dropdown route (it is /design/components); Faster next time: grep the catalog key for the page first; Perfect? no; Follow-up: roadmap rows on /design/roadmap are buttons with title and percent on separate lines by design, and the one-click scan did not cover logged-in or dialog-only views
