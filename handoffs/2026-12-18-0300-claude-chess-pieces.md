# Chess pieces and code hosting content

## Asked

Alex (via coordinator): the chess board needs pieces; the code hosting page needs real content (file list, README).

## Plan

- [x] Chess: starting position as Unicode glyphs in 64 box cells, last move highlighted
- [x] Code hosting: file list and About block
- [x] EN and FR keys; tests (64 cells, 32 pieces)
- [x] Screenshots checked
- [ ] Merged when CI is green

## Decisions

- Glyphs are text, so no image or new component. Pieces moved in the builder are layout edits; no rules are checked.
- Drag-to-move in play is a follow-up: the builder has no game logic.

## Files touched

- apps/builder/src/templates/chess.ts, code-hosting.ts, templates.test.ts
- apps/builder/src/catalog.ts, CHANGELOG.md

## Retro

- Verified how: builder tests (39), typecheck, biome, dev server screenshots.
- Perfect? no
- Follow-up: drag-to-move and legal-move highlighting need game logic (not in the builder). Card Studio still parked.
