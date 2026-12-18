# Study: vvd-website-analytics graphs for @blue-design/charts

## Asked

"do a study for our vvd-website-analytics graphs, some of them are really cool, and make our graph library much nicer. i.e. here the other text should dim when we hover a single pie chart value" (screenshot: Donut "Sources de trafic", legend not dimming).

## Plan

- [x] Clone villevd/vvd-website-analytics (read-only, depth 1, commit 0af941a) and read the draw functions, reel wires, trait explorer, hover sidecar, legend CSS
- [x] Compare with packages/charts (Donut, BarChart, XYChart, Heatmap, ChartShell, palette)
- [x] Write docs/studies/w21-analytics-graphs.md (what is cool, gaps, ranked port list)
- [x] Donut: hovering a slice dims the other legend entries (Legend gets an `active` id and `onActive`)
- [x] Check it in a browser (light and dark) and with a test (Donut.test.tsx; screenshots of /design/comparisons)

## Decisions

- Study first, one concrete fix (the donut legend) because the owner named it. The rest is a ranked list, not built.
- No PR: the session rules say to open one only when asked; branch is claude/funny-noether-2q972y.
- The analytics app has no legend hover dim (grep found none), so the donut fix is new design, not a port.

## Files touched

- docs/studies/w21-analytics-graphs.md
- packages/charts/src/ChartShell.tsx, Donut.tsx (legend link), Donut.test.tsx
- CHANGELOG.md, handoffs/OPEN.md

## Changelog line

Hovering a slice of a donut chart now dims the other legend entries, and hovering a legend entry highlights its slice.
  fr: Survoler une part d’un graphique en anneau estompe les autres entrées de la légende, et survoler une entrée de la légende met sa part en valeur.

## Retro

Duration: about 25 min; Verified how: `npx vitest run packages/charts` (122 passed), `npx tsc --noEmit`, Biome on the changed files, Playwright screenshots of the donut (slice hover, legend hover, rest) in light and dark; Wasted time on: guessing the page (Comparisons, behind the onboarding flag `apds.onboarding.v1`); Faster next time: grep the demo title in `apps/site/src` first; Perfect? no; Follow-up: linked highlight for BarChart, XYChart, Heatmap, and a tap-to-pin on touch (see OPEN.md); the ranked port list in the study.
