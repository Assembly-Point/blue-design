# Demos for other packages' pieces without one
## Asked
Audit the other packages for pieces with no demo, and add them.

## Plan
- [x] Audit script (exports of each package index vs apps and each package's demos/variants files): tmp/audit.mjs, not committed
- [x] PackageDemos.tsx: Kbd, HighlightText, Legend, MarkerGlyph, BatteryLeaf, DebugLog, ExportAllDialog, DeleteAllDialog; four Sections in Showcase
- [ ] Check in the browser (blocked: another agent's merge left apps/demo/package.json conflicted)
- [ ] Commit and push once the merge is finished
- [ ] package-lock.json: demo needs "@apds/charts" under apps/demo (run npm install --package-lock-only after the merge)

## Decisions
- Left out inner parts that only show inside a parent: ModeIcon, SignalList, WhyList, EffectTogglesList, PerformanceSettings, Btn, FieldControl, SortHeader, ZoomPan, ChartShell, DataTable (charts).
- Still without a demo and worth one: Meta (link preview), SecurityPanel and GoogleSignInButton (need the system client), DockTabs, NewBuildBanner, QualityAdvisor, SceneLights, TimeScale.
- DeleteAllDialog demo targets a throwaway key prefix and never reloads.

## Files touched
- apps/demo/src/PackageDemos.tsx (new), apps/demo/src/Showcase.tsx

## Retro
Duration: 25 min; Verified how: tsc and biome only; Wasted time on: shared tree churn (files vanished once, merge in progress); Perfect? no; Follow-up: above
