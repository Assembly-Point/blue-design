# Port the best of vvd-stitch into Blue Design

## Asked

Audit vvd-stitch's UI, port only what is missing or clearly better into blue-design on `port/vvd-stitch`, open a PR with a gap table, skips, parity checklist and open decisions. Do not touch vvd-stitch.

## Plan

- [x] Read blue-design (AGENTS.md, packages/ui, tokens, docs gallery) and vvd-stitch (vvd/web/*.py)
- [x] Gap table (see PR description)
- [x] Port ZoneMeter: model, component, FR/EN strings, exports
- [x] Tests (model + render) and docs entry with demo
- [x] biome, typecheck, tests
- [ ] Open PR

## Decisions

- One port: ZoneMeter. It is the only stitch pattern blue-design has no equivalent for.
- Level is icon + aria-valuetext, never colour alone (stitch used colour only).
- Tokens reused (--ap-ok, --ap-warn, --ap-danger); no new token, no stitch hex.
- Stitch's 0.01 ms reduced-motion rule is skipped: blue-design fixed that on 2026-12-20.
- StageList (pipeline stages with parallel lanes) is held for the owner's call, see PR.

## Files touched

- packages/ui/src/ZoneMeter.tsx, ZoneMeter.test.tsx, zone-meter-model.ts, zone-meter-model.test.ts
- packages/ui/src/catalog.ts, index.ts
- apps/site/src/gallery/docs.display.tsx
- CHANGELOG.md

## Changelog line

A new live meter shows a reading on a scale with its good and warning ranges, and says the level in words as well as colour.
  fr: Un nouvel indicateur en direct montre une mesure sur une échelle avec ses plages idéale et à surveiller, et dit le niveau en mots en plus de la couleur.

## Retro

Duration: about 1 h; Verified how: biome, tsc, vitest packages/ui and gallery (349 passed), screenshot of the docs demo; Wasted time on: npm ci ENOTEMPTY on Windows (worked with npm install --no-save); Faster next time: install in the worktree with npm install first; Perfect? no; Follow-up: StageList decision, full `npm run check` on CI.
