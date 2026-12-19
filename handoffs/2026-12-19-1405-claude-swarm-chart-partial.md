# Charts mark the period still running

## Asked

APDS swarm (Alex, 2026-12-19), backlog item C1: the Val-d'Or dashboard draws every period still running (current month, day) as incomplete: dotted line, hollow markers, striped band (`partialFrom`, `stripeBand` in vvd-website-analytics `interactive/app.js`). Blue Design charts had no way to say that, so a half month read as a drop.

## Plan

- [x] `partialFrom` on XYData, `partial` on Datum, one helper (`partial.ts`) with tests
- [x] XYChart: striped band, dashed line and hollow markers from the first open point, "(in progress)" in tooltip and table
- [x] BarChart and BarList: hatched open bar, same suffix
- [x] Gallery demo uses it; changelog line

## Decisions

- Index, not date: the chart cannot know what "now" means for an app's x values, so the app says where the open period starts (same contract as the dashboard's `partialFrom`).
- The line joins the last complete point to the first open one with the dashed segment, so the series reads as continuous.
- Hatch uses an SVG pattern in the series colour, so it follows skins and light/dark.

## Files touched

- packages/charts/src/partial.ts, partial.test.ts, types.ts, XYChart.tsx, BarChart.tsx, charts.css, catalog.ts
- packages/charts/src/demos (gallery), CHANGELOG.md

## Changelog line

Charts: a period still running (this month, today) is drawn as in progress, with a dotted line, hollow points and a striped band, so a half month no longer looks like a drop.
  fr: Graphiques : une période en cours (ce mois-ci, aujourd’hui) est dessinée comme incomplète, avec une ligne pointillée, des points creux et une bande hachurée, pour qu’un demi-mois n’ait plus l’air d’une chute.

## Retro

Duration: 25 min; Verified how: charts vitest 180 passed (new partial + render tests), tsc, check.mjs, build, screenshots of /design/components XYChart and BarChart at 1280 and 390, light and dark; Wasted time on: first demo hatched a zero bar; Faster next time: pick demo data with a visible value; Perfect? no; Follow-up: BarChart x labels overlap at desktop width (OPEN.md).
