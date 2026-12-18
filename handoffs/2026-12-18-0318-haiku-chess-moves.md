# Move list and taken-pieces panel
## Asked
Parity task impl-64 (chess): presentational move list with captured pieces and status, beside the chess board.

## Plan
- [x] worktree agent/chess-moves from origin/main, npm ci
- [x] packages/ui MoveList + test
- [x] fr/en Ui keys
- [x] demo on /design/demo/chess-board
- [ ] checks, screenshots 1280/390 light/dark
- [ ] PR, ship task, taskq done

## Decisions
- MoveList is presentational: moves (SAN), tookBy {white, black}, status string from app.
- Demo route reuses /design/demo/chess-board (no new route).

## Files touched
- packages/ui/src/MoveList.tsx, MoveList.test.tsx, catalog.ts, index.ts
- apps/site/src/demo/ChessBoardDemo.tsx, apps/site/src/i18n.ts
- CHANGELOG.md

## Changelog line
The chess page shows the move list (numbered pairs), the pieces each side took and the game status beside the board.
  fr: La page d’échecs affiche la liste des coups (paires numérotées), les pièces prises de chaque côté et l’état de la partie à côté de l’échiquier.

## Retro
Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
