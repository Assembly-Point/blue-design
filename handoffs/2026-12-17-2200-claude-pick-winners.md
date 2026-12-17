# Pick one variant per component

## Asked

Alex: pick winners, delete the rest.

## Plan

- [x] Keep one gallery entry per component, delete others (spinners and adaptive left)
- [x] Remove demos and og cards only the losers used

## Decisions

Winners chosen by Claude; only gallery entries removed, not component props.

## Files touched

variants files in charts, commands, data, feedback, i18n, tokens, meta, shell, three, systems; tests; og centered/panel PNGs.

## Changelog line

One variant kept per component.

## Retro

Verified: vitest. Perfect? no. Follow-up: unused MaterialDemo, QualityCompareDemo in three/componentDemos.tsx.
