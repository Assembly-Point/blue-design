# RadioGroup primitive (swarm iteration 1)

## Asked

APDS swarm audit (agent 03): packages/ui had no Radio; five places hand-roll role=radio groups (InspectorSection, GraphicsQuality, ForceGraph, mouse SettingsPanel, adaptive Panel).

## Plan

- [x] packages/ui/src/RadioGroup.tsx: native radios in a fieldset with a legend, controlled or uncontrolled, icon and description per option, disabled, horizontal or vertical
- [x] Tests: RadioGroup.test.tsx (click, ArrowDown, controlled, defaultValue, disabled, accessible name)
- [x] Gallery demo and doc entry (apps/site/src/gallery/docs.controls.tsx), en and fr
- [x] Phone: responsive.css no longer forces .blue-design-radio to 44 px; the label row is the 44 px target
- [x] Screenshots: light and dark at 1280, light at 390

## Decisions

- The worker also migrated the economy panel's mode switch (packages/adaptive/src/Panel.tsx) to RadioGroup. Reverted: that switch is a segmented control with its own look, and the mission says never standardise away a useful difference. A SegmentedControl primitive is the right home for it (backlog).
- Unchecked dot uses border-mute (3:1 or more on bg) instead of --ap-border-strong, which was faint in dark mode.

## Files touched

- packages/ui/src/RadioGroup.tsx, RadioGroup.test.tsx, index.ts, responsive.css; apps/site/src/gallery/docs.controls.tsx; CHANGELOG.md

## Changelog line

See CHANGELOG.md.

## Retro

Duration: 35 min; Verified how: vitest, tsc, biome, scripts/check.mjs, screenshots; Wasted time on: shot.mjs --scroll-to cannot reach lazily mounted gallery demos; Faster next time: scroll the h3 into view first, then wait for the demo selector; Perfect? no; Follow-up: migrate the four remaining hand-rolled radio groups; the doc entry's "Used in" link points at /app/operations, which does not use RadioGroup yet.
