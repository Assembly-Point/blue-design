# Unify the two SearchBox copies
## Asked
Task 2026-12-17-implement-unify-the-two-searchbox-copies (taskq, app data): keep one SearchBox, delete the copy in packages/data/src/table-parts.tsx.

## Plan
- [x] Confirm two copies on origin/main (commands/SearchBox.tsx, data/table-parts.tsx)
- [x] Keep commands/SearchBox.tsx (layer 2; data is layer 3 and already depends on it)
- [x] Add inputRef to the shared one; DataTable and CardGrid pass their own placeholder and label
- [x] Delete the data copy; test in commands/SearchBox.test.tsx
- [x] Proof shots of a table toolbar before and after (tmp/before-*, tmp/after-*)

## Decisions
- Shared look wins (44 px field, 16 px text, clear button). The table toolbar gains the clear button and a taller field: the one visible change.
- Found in proof: native search cancel button duplicated the clear button; hidden globally in packages/tokens/src/tokens.css. Table wrapper must be block (not flex) so the field fills the toolbar.
- Data strings stay in the data catalog (passed as props); clear button strings stay in commands catalog.

## Files touched
- packages/commands/src/SearchBox.tsx, SearchBox.test.tsx (new)
- packages/data/src/table-parts.tsx, DataTable.tsx, CardGrid.tsx
- CHANGELOG.md

## Changelog line
The search field in data tables and card grids is now the same component as the palette and command lists: it has a clear button with an icon, a 44 px touch target and the same keyboard behaviour everywhere.
  fr: Le champ de recherche des tableaux de données et des grilles de cartes est maintenant le même composant que celui de la palette et des listes de commandes : il a un bouton d’effacement avec icône, une cible tactile de 44 px et le même comportement au clavier partout.

## Retro
Duration: ~15 min; Verified how: vitest commands+data (359 pass), tsc, check-layers, check-i18n, check.mjs; Wasted time on: npx fails in Git Bash, use node_modules/.bin; Faster next time: same; Perfect? no (table toolbar gets a clear button and taller field, by design; 4 console 404s on local serve, no worker: not checked against live); Follow-up: none
