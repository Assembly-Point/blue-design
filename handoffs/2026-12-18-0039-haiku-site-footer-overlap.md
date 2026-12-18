# Site footer overlaps page content at 390 px
## Asked
Parity task (impl-25): footer / status bar overlaps bottom of page content at phone widths; fix once in Layout, on every page.

## Plan
- [x] Find cause: footer absolutely positioned, main reserved fixed 5.5rem; footer is 121 px tall at 390 px.
- [x] Footer in flow in the column, phone wrapper reserves the MobileNav height.
- [x] Build, screenshot 390x800 light and dark on data, graph, pager, scrolled to bottom.
- [x] check.mjs, biome, tsc.

## Decisions
- Footer in flow (not absolute) so its height never matters; no per-page hacks.
- MobileNav is fixed; footer wrapper pads 4.5rem + safe-area on phones, so bar and footer stack, not overlap.
- No Vitest added: pure layout change, verified visually.

## Files touched
- apps/site/src/Layout.tsx
- CHANGELOG.md

## Changelog line
The footer no longer covers the bottom of pages on phones: the last content scrolls fully above it and the bottom bar.
  fr: Le pied de page ne couvre plus le bas des pages sur téléphone : le dernier contenu défile entièrement au-dessus du pied de page et de la barre du bas.

## Retro
Duration: ~25 min; Verified how: build + shots (before/after, light/dark) + check.mjs + tsc; Wasted time on: shot.mjs has no scroll option, wrote a small Playwright script; Faster next time: add --scroll-bottom to shot.mjs; Perfect? yes; Follow-up: none
