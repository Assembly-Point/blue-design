# Chess page template

## Asked

Alex: a chess page template for the builder, one PR, after the template picker (#115).

## Plan

- [x] Read the square and grid elements
- [x] Chess template from existing elements (8x8 grid of squares, side panel)
- [x] EN and FR keys, picker icon
- [x] Tests: 64 squares in an 8x8 grid, template list
- [x] Screenshot check
- [ ] PR merged when CI is green

## Decisions

- Board is squares, not pieces: the builder has no piece element, and a game needs logic that is out of scope.
- Same pattern as the code hosting page, so no new component.

## Files touched

- apps/builder/src/templates/chess.ts, index.ts, templates.test.ts
- apps/builder/src/TemplatePicker.tsx, catalog.ts, CHANGELOG.md

## Changelog line

The new page picker offers a chess page with an 8 by 8 board.

## Retro

- Verified how: builder tests (39), typecheck, biome, screenshot in the dev server.
- Perfect? no
- Follow-up: the header tabs are cropped at 1280 to 1920 px widths by the canvas frame width, same as the code hosting page. Card Studio needs repo access or the live page.
