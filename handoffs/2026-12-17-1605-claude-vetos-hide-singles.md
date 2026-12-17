# Vetos: hide single variants

## Asked

"Hide single variants" (components with one variant have nothing to compare).

## Plan

- [x] `single` URL flag (`?single=1` shows them), default hidden
- [x] Gallery, review, sidebar, palette and progress bar use the filtered list
- [x] "Include single variants" chip in the Display panel

## Decisions

- Hidden by default and reversible, in the URL; progress counts only what is shown, so 100% is reachable.
- Worked in a git worktree: the main folder's vetos files were mid-edit by another agent and then reverted under me.

## Files touched

- apps/vetos/src/{App.tsx,url.ts,Toolbar.tsx,i18n.ts}

## Changelog line

Vetos hides components that have a single variant (nothing to compare); "Include single variants" in Display brings them back.
fr: Vetos masque les composants à variante unique (rien à comparer); « Inclure les variantes seules » dans Affichage les ramène.

## Retro

Duration: 25 min; Verified how: built in the worktree, checked 157 to 138 total, ?single=1 shows EconomyBadge, chip in Display (desktop, light); Wasted time on: another agent's working-tree changes overwriting mine; Perfect? no; Follow-up: phone width and dark not checked; French wording needs a native check; Decisions view still lists all cross-app questions (not variants)
