# Reusable copy to clipboard

## Asked

Add "Copy to clipboard" logic to the app that can be reused.

## Plan

- [x] `copyText` (async API, execCommand fallback) and `useCopy` hook in @blue-design/ui
- [x] Test copyText
- [x] Switch Vetos Summary and shell DebugLog to it

## Decisions

- Lives in packages/ui (shell and vetos already depend on it). packages/feedback ErrorBlock has its own copy and no @blue-design/ui dependency: left as is.
- No changelog line: developer helper, nothing new visible.

## Files touched

- packages/ui/src/clipboard.ts, clipboard.test.ts, index.ts (export)
- packages/shell/src/DebugLog.tsx, apps/vetos/src/Summary.tsx

## Retro

Duration: 10 min; Verified how: vitest, biome, tsc; Wasted time on: none; Faster next time: n/a; Perfect? no; Follow-up: ErrorBlock still uses navigator.clipboard directly
