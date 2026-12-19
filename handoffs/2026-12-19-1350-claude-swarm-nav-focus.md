# Swarm iteration 2: shell navigation keyboard focus

## Asked

Alex: Blue Design swarm, keep improving. Accessibility agent backlog items A3 and A4 (packages/shell/src/Nav.tsx).

## Plan

- [x] Tabs: arrows, Home, End select and move focus (focus used to stay on a tab that became tabIndex -1)
- [x] Tabs: tab ids, aria-controls, labelled and focusable tab panel
- [x] Overflow menu: focus first item on open, arrows/Home/End move, Escape closes and returns focus to the More button
- [x] Phone More sheet: focus moves in, Tab stays inside, Escape works from anywhere, focus returns to More
- [x] Tests: packages/shell/src/Nav.test.tsx (rovingIndex, tabs focus, panel labelling, sheet focus trap)

## Decisions

- DOM queries on container refs, not refs on Btn (Btn has the same ref-overwrite issue Button had; left for a follow-up).
- The backdrop click keeps closing the sheet; Escape on the document is its keyboard twin.

## Files touched

- packages/shell/src/Nav.tsx, Nav.test.tsx

## Changelog line

Keyboard: arrow keys in a tab strip now move focus with the selection, the overflow menu and the phone More sheet keep focus inside and Escape brings you back to the button that opened them.
  fr: Clavier : les flèches d’une rangée d’onglets déplacent maintenant le focus avec la sélection, le menu de débordement et la feuille Plus du téléphone gardent le focus à l’intérieur, et Échap ramène au bouton qui les a ouverts.

## Retro

Duration: 15 min; Verified how: vitest packages/shell (54), tsc, check.mjs, check-layers; Wasted time on: jsdom has no layout, so Tabs hid every inactive tab until clientWidth was stubbed; Faster next time: stub clientWidth up front for measured components; Perfect? no; Follow-up: Btn in packages/shell/src/parts.tsx should merge a caller ref like Button now does; not tried with a real screen reader.
