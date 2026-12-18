# Chess rules engine

## Asked

Coordinator relay of Alex: one PR for the chess rules engine (legal moves, drag to move), merged when CI is green.

## Plan

- [x] Rules engine: attacks, check, legal moves, promotion, mate and stalemate (chess-rules.ts)
- [x] Tests: start position, Scholar's mate, king and attacked squares, promotion, stalemate
- [x] Chess template highlights the engine's legal targets for the e2 pawn
- [x] Drag-to-move: not possible in the builder export, which has no scripts (see Decisions)
- [ ] Merged when CI is green

## Decisions

- Castling and en passant are not implemented; the module says so in its header.
- Drag-to-move is not built. The builder exports static HTML with no scripts (a test asserts this), so an in-play drag cannot be carried by a page. It would need a runtime component in the app, not a template.

## Files touched

- apps/builder/src/templates/chess-rules.ts, chess-rules.test.ts, chess.ts
- CHANGELOG.md

## Retro

- Verified how: builder tests (54), typecheck, biome.
- Perfect? no
- Follow-up: castling and en passant; a play mode that accepts drag (needs an app-side runtime, not a template).
