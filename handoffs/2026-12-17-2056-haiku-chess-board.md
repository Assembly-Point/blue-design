# Chess board component (2D, read-only)
## Asked
Task 2026-12-18-implement-chess-board-component-2d-read-only (parity loop, chess-board): read-only 2D board from FEN, pieces, last-move highlight, flip, coordinates, square names for screen readers, keyboard focus, FEN tests, fr/en keys, demo with 3 positions.

## Plan
- [x] FEN parser + tests (packages/ui/src/chessFen.ts)
- [x] ChessBoard component + tests (packages/ui/src/ChessBoard.tsx)
- [x] catalog fr/en, index exports, board tokens in packages/tokens
- [x] demo route /demo/chess-board, scripts/routes.mjs, nav entry
- [x] check.mjs, check-layers, biome, tsc, build, screenshots 1280/390 light/dark
- [ ] PR, ship task

## Decisions
- Lives in packages/ui (layer 1). Unicode glyphs, colour from new --ap-board-* tokens.
- Roving tabindex on squares; arrows, Home, End.
- Read-only: no clicks, clocks or 3D.

## Files touched
- packages/ui/src/chessFen.ts, chessFen.test.ts, ChessBoard.tsx, ChessBoard.test.tsx
- packages/ui/src/catalog.ts, index.ts
- packages/tokens/src/tokens.css
- apps/site/src/demo/ChessBoardDemo.tsx, routes.tsx, apps/site/src/demoPages.ts, apps/site/src/i18n.ts
- scripts/routes.mjs, CHANGELOG.md

## Changelog line
The chess board component (FEN position, last-move highlight, flip, coordinates, arrow-key focus on squares) is in the components library, with a demo at /design/demo/chess-board.
  fr: Le composant échiquier (position FEN, surlignage du dernier coup, retournement, coordonnées, focus aux flèches sur les cases) est dans la bibliothèque, avec une démo à /design/demo/chess-board.

## Retro
Duration: about 50 min; Verified how: vitest 22 pass, check.mjs, check-layers, tsc, build, shot.mjs 1280/390 light and dark; Wasted time on: first grid layout (flex-1 rows cropped the board), contrast of white pieces; Faster next time: size the board grid with minmax rows from the start; Perfect? no (last-move ring is subtle at downscale; not zoom-checked); Follow-up: zoom check of the last-move ring.
