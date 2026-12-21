# Port vvd-photo-metadata UI ideas into Blue Design

## Asked

Audit vvd-photo-metadata's UI, port only its best reusable ideas into Blue Design on `port/vvd-photo-metadata`, open a PR, do not modify the source repo.

## Plan

- [x] Audit the source (one read-only agent, spot-read) and diff against Blue Design.
- [x] Tokens: nothing to port (Blue Design already has every token family the source has, plus the ones it lacks).
- [x] Primitives and hooks: `urlState` + `useUrlState`, `useStaleResults`, `treeCheck` in packages/ui.
- [x] Commands: `searchOperators` in packages/commands.
- [x] Docs: `docs/comparisons/vvd-photo-metadata.md` (gap table, skips, parity checklist, decisions).
- [x] Tests for each port; biome, tsc and vitest green.
- [ ] Open decisions listed in the PR; follow-up to wire SearchBox to the new pieces.

## Decisions

- Ported pure models plus thin hooks, not the source's string-HTML renderers.
- The `:where()` theme-kit layer is skipped: Blue Design themes by tokens and Tailwind.
- `Checkbox` already has `indeterminate`, so only the tree model was added.

## Files touched

- packages/ui/src: urlState.ts, useUrlState.ts, useStaleResults.ts, treeCheck.ts (+ tests), index.ts
- packages/commands/src: searchOperators.ts (+ test), index.ts
- docs/comparisons/vvd-photo-metadata.md, CHANGELOG.md

## Changelog line

Added to CHANGELOG.md.

## Retro

Duration: about 40 min. Verified how: biome, tsc, vitest on the new files. Wasted time on: a broken token-optimizer hook printing errors on every call. Perfect? no. Follow-up: wire `SearchBox` to `parseSearchOperators` and `useStaleResults`; replace the hand-written `replaceState` calls in data/ with `useUrlState`.
