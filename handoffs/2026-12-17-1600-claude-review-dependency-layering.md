# Review: define and enforce package layers

## Asked

Monitor review (no code written by reviewer).

## Evidence

13 packages, no declared layering. `@apds/ui` is a grab-bag (button, dialog, theme, fuzzy, toast, palette, zustand) and `@apds/data`/`shell`/`i18n` depend on it for unclear reasons. `@apds/i18n` and `@apds/tokens/messages` (`MSG`, `pick`) are two localisation systems. `@apds/meta` mixes Hono server code, resvg-wasm and a React peer in one package (server and browser code in the same entry).

## Plan

- [x] cde051c Write `docs/ARCHITECTURE.md`: layers L0 tokens/core (no React) > L1 ui primitives > L2 feature packages (data, commands, feedback, charts, three, i18n) > L3 systems/shell > apps. A package may import only from lower layers
- [x] cde051c Enforce with a check in `scripts/check.mjs` (parse package.json deps + imports) and run it in CI
- [ ] Merge `tokens/messages` into `@apds/i18n` (one catalog system, typed keys, fr first); remove `pick`/`MSG`
- [x] cde051c Split `@apds/meta` into `meta/server` (Hono, resvg) and `meta/client` via separate `exports` entries so a browser bundle never pulls resvg-wasm
- [x] cde051c Add `sideEffects` (CSS only) and a subpath `exports` map per package so apps tree-shake
## Progress

Layers are in `scripts/check-layers.mjs` (L0-L5, refined from the plan to match the real graph; green, no upward import). Not done: merging `tokens/messages` and the per-package `MSG`/`pick` catalogs into `@apds/i18n` (another agent owns i18n): run `grep -rn "MSG" packages` to find them.

## Done when

Layer check is green in CI; no upward import exists; one i18n system.
