# Fix builder selection box misplacement

## Asked

Alex: "fix some elements in builder show wrong position", with a screenshot of the error block selected. The blue box and its toolbar sat above the block and cut into its top edge.

## Plan

- [x] Find the cause in apps/builder/src/Canvas.tsx
- [x] Re-measure the selection and hover boxes when the page changes size (ResizeObserver, MutationObserver, fonts, window resize)
- [x] Reproduce on main and check the fix in a browser screenshot
- [x] Biome, typecheck, unit tests
- [ ] PR, CI green, merge

## Decisions

- Measurement ran only on a Canvas render, so a sibling or text that grew after the render left the box behind. Fixed in the canvas, not per element.
- No i18n strings added.

## Files touched

- apps/builder/src/Canvas.tsx
- CHANGELOG.md

## Changelog line

The selection box in the builder follows its block when the content above it or inside it changes size, so it no longer sits on empty space.
  fr: Le cadre de sélection du constructeur suit son bloc quand le contenu au-dessus ou à l’intérieur change de taille, au lieu de rester sur un espace vide.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? ; Follow-up:
