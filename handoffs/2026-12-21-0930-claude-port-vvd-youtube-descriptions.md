# Port vvd-youtube-descriptions

## Asked

Audit the UI of vvd-youtube-descriptions (vanilla CSS/JS, FastAPI static pages) and port only what blue-design lacks or does worse. Branch `port/vvd-youtube-descriptions`, PR, source repo untouched.

## Plan

- [x] Audit source: v2.css (4 OS themes, chips, stepper, choice cards, toast, compare grid), v2.js (wordDiff), style.css (legacy v1)
- [x] Compare with blue-design: Chip, Badge, Wizard, SegmentedControl, RadioGroup card, Alert, Progress, skins all exist
- [x] Tokens: `--ap-diff-add`, `--ap-diff-del` + contrast test
- [x] Model: word diff (`word-diff-model.ts`) + tests
- [x] Component: `TextDiff` (split and inline) + tests, export, docs entry, changelog
- [ ] Open PR

## Decisions

- Only the word diff is missing from blue-design; everything else is covered or one-off (see PR gap table).
- Rewrote the diff in TypeScript, returning segments instead of HTML strings, so React escapes the text.
- Colour is never the only signal: del is struck through, ins is underlined, each run has a spoken "Removed" or "Added" prefix.
- Model file is `word-diff-model.ts`: `textDiff.ts` and `TextDiff.tsx` collide on case-insensitive file systems.
- Skipped the four OS skins (Material 3, Fluent, Apple, Win98): a taste call left to Alex in the PR.

## Files touched

packages/ui/src/word-diff-model.ts, word-diff-model.test.ts, TextDiff.tsx, TextDiff.test.tsx, index.ts, theme.css; packages/tokens/src/tokens.css, contrast.test.ts; apps/site/src/gallery/docs.diff.tsx, registry.ts; CHANGELOG.md

## Changelog line

New TextDiff component: shows what changed between two texts, word by word.
  fr: Nouveau composant TextDiff : montre ce qui change entre deux textes, mot par mot.

## Retro

Duration: about 60 min; Verified how: biome, tsc, vitest on touched files, npm run check (see PR); Wasted time on: a file name clash on Windows (textDiff vs TextDiff); Faster next time: name model files `*-model.ts` from the start; Perfect? no; Follow-up: OS skins decision, see PR.
