# Compact Select for toolbars, data table filters use it

## Asked

APDS swarm iteration 3, item 1: the data toolbar selects are dense, so they need a compact Select before they can move off bare `<select>`.

## Plan

- [x] Select `size="sm"`: small muted label beside a compact field from the sm breakpoint, stacked with a 44 px target on phones
- [x] FacetBar pickers use it (same labels, "All values" first choice and counts)
- [x] Screenshots: gallery DataTable, light 1280 and dark 390 with the filters open
- [x] npm run check, push main

## Decisions

- The prop is `size` like Button's; the native select `size` attribute (visible rows) is dropped from the props, since a listbox select is not a pattern Blue Design uses.
- DataTable group-by and CardGrid sort stay as they are: the first hides its label on phones and the second turns into an icon button, which Select does not do yet.

## Files touched

- packages/ui/src/Select.tsx, index.ts; packages/data/src/FacetBar.tsx

## Changelog line

Data table filters use the shared list field, so they match every other form and keep a large tap target on phones.
  fr: Les filtres des tableaux utilisent le champ de liste partagé : ils ressemblent aux autres formulaires et gardent une grande zone tactile sur téléphone.

## Retro

Duration: 20 min; Verified how: vitest data and ui (688), tsc, screenshots; Wasted time on: nothing; Faster next time: keep one vite server per worktree and start it after npm ci; Perfect? no; Follow-up: an icon-only mode for Select would let CardGrid sort and DataTable group-by move too.
