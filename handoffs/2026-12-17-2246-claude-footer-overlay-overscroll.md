# Fix over-scroll and pin footer overlay

## Asked

Alex: scrolling can go past the page content into almost a screen of empty space. The footer should stay at the bottom of the viewport like an overlay, show more details, have clickable items and hover info.

## Plan

- [x] Reproduce: measured each page at 1280x800 and 390x844
- [x] Find the cause: the home page and the component catalogue let a grid track grow to its widest child, so the page scrolled sideways into empty space
- [x] Fix the catalogue grid (min-w-0, minmax(0,1fr))
- [x] Make the footer a pinned overlay in the page column, with a details panel and clickable version and status
- [x] Typecheck, Biome, unit tests, build, screenshots desktop and phone
- [ ] PR, merge, watch Deploy

## Decisions

- Footer lives in packages/ui and is shared with the builder, so the builder footer gets the details panel too.
- Only the layout of the site changed here. Other threads own the sidebar, buttons, themes, landing copy.

## Files touched

- apps/site/src/Layout.tsx
- apps/site/src/SpecCatalog.tsx
- packages/ui/src/Footer.tsx
- CHANGELOG.md

## Changelog line

Footer floats over the bottom of every page with details and clickable items; no more sideways scroll into empty space.

## Retro

- Duration: one session
- Verified how: build, measured scrollWidth and footer position with Playwright, screenshots at 1280 and 390 wide, vitest, tsc, biome
- Wasted time on: first guessed the vertical overscroll; the real cause was horizontal
- Faster next time: measure scrollWidth first
- Perfect? no
- Follow-up: the homepage table (Elements) still has a wide scroll wrapper, check on the phone
