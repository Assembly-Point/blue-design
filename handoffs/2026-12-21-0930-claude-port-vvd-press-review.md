# Port the best UI ideas from vvd-press-review

## Asked

Audit vvd-press-review's UI and port only what is better or missing into blue-design; PR on `port/vvd-press-review`; do not touch the source repo.

## Plan

- [x] Audit the source UI (5k lines, email-derived tokens, Tailwind v3)
- [x] Compare against packages/ui, feedback, tokens
- [x] Port Badge `icon`
- [x] Port StageList + pure model, tests, docs entry, fr/en strings
- [x] Run biome, typecheck, tests, check scripts

## Decisions

- Tokens: nothing ported. The source's tokens come from an email template (brand ink/paper/gold, `.dash-scale` selectors that restyle children by attribute); blue-design's `--ap-*` tokens, skins and type scale are broader.
- Undo (10 s), skeleton sweep, toggle chips, progress bar: already covered, and better, here (`toasts.undoable`, Skeleton, Chip, Progress).
- Business pieces (ownership graph, legal pages, source pages, workflow graph) skipped: app-specific.

## Files touched

- packages/ui/src: Badge.tsx (+test), StageList.tsx, stageList-model.ts, tests, catalog.ts, index.ts
- apps/site/src/gallery/docs.display.tsx, CHANGELOG.md

## Changelog line

New StageList and Badge icon (see CHANGELOG.md).

## Retro

Duration: about 1 h; Verified how: vitest on the new files, biome, typecheck; Wasted time on: the source repo has little reusable UI; Faster next time: check the target's component list first; Perfect? no; Follow-up: see PR "Open decisions"
