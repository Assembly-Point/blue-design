# kanban: M opens a column picker, moves are undoable

## Asked
Task kanban-m-opens-a-column-picker (parity loop): M on a focused card opens a column picker (current column disabled, arrows + Enter, Escape closes). A move through menu or keyboard is one undo step with the Undo strip; aria-live polite announcement, fr + en.

## Plan
- [x] Worktree agent/kanban-move from origin/main, npm ci
- [x] M key -> FloatingMenu column picker (packages/data/src/Kanban.tsx)
- [x] One undo snapshot for every move and delete; live region announces each change
- [x] i18n keys fr + en (catalog.ts)
- [x] Vitest outcome tests (Kanban.test.tsx, 9 pass)
- [x] Proof shots 1280/390, light/dark, fr (tmp/kanban-*.png)
- [ ] changelog, commit, PR, ship task

## Decisions
- Undo keeps the whole list it replaced (snapshot) instead of re-splicing one card: one step for any move or delete.
- Confirm-dialog delete now also offers Undo (same strip).
- Picker reuses the shared FloatingMenu (no new popover).

## Files touched
- packages/data/src/Kanban.tsx, Kanban.test.tsx, catalog.ts
- CHANGELOG.md, this handoff

## Changelog line
Kanban: pressing M on a focused card opens a column picker (the current column is greyed out). A move by keys, drag or buttons can be undone in one step, and screen readers hear where the card went.
  fr: Tableau kanban : la touche M sur une carte ouvre un choix de colonne (la colonne actuelle est grisée). Un déplacement, au clavier, par glisser-déposer ou avec les boutons, s’annule en une seule étape, et les lecteurs d’écran annoncent où la carte est allée.

## Retro
Duration: ~25 min; Verified how: vitest (data package 273 pass), tsc, check/check-layers/check-i18n, shots on kanban-lanes variant; Wasted time on: wrong route (demo/data has no kanban), backslashes eaten in bash; Faster next time: variant id kanban-lanes is in packages/data/src/variants.ts; Perfect? no; Follow-up: MenuList rows are 36 px (below 44 px target) in shared commands package.
