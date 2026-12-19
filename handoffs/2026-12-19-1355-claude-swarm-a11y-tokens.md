# Swarm iteration 1, batch A: focus ring follows skin, readable danger fills

## Asked

Alex's APDS swarm mission (2026-12-19): audit with 10 agents, then implement the first safe, evidence-backed improvements and merge them.

## Plan

- [x] Focus ring reads --ap-focus; --ap-focus defaults to the accent (default skin unchanged), so skin focus colours and the custom focus colour finally apply
- [x] --ap-danger-solid token (Tailwind bg-bad-solid) for white-on-danger fills: Button danger, Badge solid bad
- [x] Contrast measured in Chromium for every skin and mode
- [x] Dropped from this PR because parallel swarm PRs already carry them: reduced-motion loops (#235), disabled field hover (#235), rounded-apds classes (#233)

## Decisions

- #249 (other swarm) landed a hex --ap-danger-solid and --ap-on-danger first. Merge kept theirs for the default skin (its contrast test reads hex) and adds a color-mix of the skin's own --ap-danger (93% light, 82% dark) in the five skins that override --ap-danger, so they keep their own red. Measured white-on-fill across all 20 skin x mode pairs: lowest 4.73 (rose dark).
- Focus colour per skin measured against --ap-bg: lowest 3.5:1 (arctic light), all pass 1.4.11.
- Field border contrast (1.4.11, --ap-border is 1.4:1) left for a separate PR: it changes every form's look and needs screenshots per skin.

## Files touched

- packages/tokens/src/tokens.css, packages/tokens/src/tokens.test.ts, packages/ui/src/theme.css, packages/ui/src/Button.tsx, packages/ui/src/Badge.tsx, CHANGELOG.md

## Changelog line

See CHANGELOG.md.

## Retro

Duration: 45 min; Verified how: vitest (tokens, ui, data), tsc, biome, scripts/check.mjs, Chromium probe of resolved tokens per skin and mode, danger button screenshots light and dark; Wasted time on: a second swarm in another project was fixing the same files at the same time; Faster next time: list open PRs before picking work; Perfect? no; Follow-up: field border token PR.
