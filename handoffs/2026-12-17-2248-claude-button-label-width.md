# Keep button size when its label changes

## Asked

Alex (voice): when a button label changes ("Copy for AI" to "Copied"), the layout around it must not shift. Keep the size both ways: a longer label must not grow the button; shrink the text (hyphen or smaller text) instead.

## Plan

- [x] Read the shared Button and find the copy labels (packages/feedback ErrorBlock, shell DebugLog, site demo)
- [x] Fit rule as a pure function (buttonFit.ts) with tests
- [x] Width lock and label fit hook (buttonLabel.ts), used by Button.tsx
- [x] Browser check on the built site at 1280 and 390 px: real click on Copy keeps 85.2 px wide
- [ ] PR, merge on green CI, Deploy check

## Decisions

- Width locks at the first measured width, and re-measures when the parent resizes (so w-full buttons still follow their container).
- Text shrinks down to 0.75 of its size, then is cut with an ellipsis. Hyphenation not used: labels are nowrap, so a hyphen would not help; the shrink covers it.
- Lock uses max-content and flex-shrink 0 while measuring; a button in a flex row was otherwise measured squeezed (60 px instead of 85 px).

## Files touched

- packages/ui/src/Button.tsx
- packages/ui/src/buttonLabel.ts (new)
- packages/ui/src/buttonFit.ts (new)
- packages/ui/src/buttonFit.test.ts (new)
- CHANGELOG.md

## Changelog line

Buttons keep their size when their label changes (Copy for AI becoming Copied): the text shrinks or is cut instead, so the buttons around it no longer jump.
  fr: Les boutons gardent leur taille quand leur texte change (Copier pour l’IA devenant Copié) : le texte rétrécit ou est coupé au lieu de faire bouger les boutons autour.

## Retro

Duration: about 25 min; Verified how: vitest (buttonFit), tsc, biome, built site, Chromium click on Copy at 1280 and 390 px; Wasted time on: a label check that mutated the DOM directly (React never saw it) and a width measured inside a flex row; Faster next time: measure with max-content from the start; Perfect? no; Follow-up: a label change in a non-button element is not covered; the label-change check by DOM mutation is not a real test, use a click.
