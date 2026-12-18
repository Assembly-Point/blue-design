# W21: vvd-website-analytics graphs, what to take for @blue-design/charts

Read-only study of `villevd/vvd-website-analytics` at commit `0af941a` (depth 1 clone), compared with `packages/charts/src`. It goes deeper than W16, which only read the first 220 lines of `interactive/app.js`.

Read: `interactive/app.js` (every `draw*` function, `renderReels`, the trait explorer, `legend`, `showTip`, `bind`), `chart-hover.js`, `chart-zoom.js`, the legend and picker CSS in `styles.css`, `chart_data.py` and the head of `chart_style.py`. Not read: `facebook.js`, `live-globe`, the `make_*.py` bodies, the tests.

## 1) The hover dim from the screenshot

Our `Donut` already fades the other slices (opacity 0.5) and shows the hovered value and label in the centre. What is missing is the link to the legend: the legend entries (Direct, Recherche, Réseaux sociaux, Autre) stay at full strength, so the eye has two places that disagree.

The analytics app does not do this either (no legend hover state anywhere; its legend only toggles `.off` at opacity 0.35, and its only hover emphasis is a 1px outline on `.reel-bar.on`). So this is new design, not a port. Rule for every chart:

- One `active` id per chart. Marks, legend entries, the centre label and the table row all read it.
- Everything that is not the active id drops to about 40 % (text by opacity or `color-mix`). The active entry stays full.
- Colour and opacity only, 120 ms, never size or position (AGENTS.md section 11). No transition when `useChartMotion().animate` is false, but the dim itself still applies.
- Keyboard focus equals hover. On touch, a tap should pin the highlight and a second tap clear it (not built yet: today a tap highlights while the finger is down).
- Hovering a legend entry drives the marks too (two-way).
- Apply to `Donut`, `BarChart`, `XYChart` (fade the other series), `Heatmap` (fade other rows).

Done for `Donut` in this change: `Legend` in `ChartShell.tsx` takes `active` and `onActive` (and exports `LEGEND_DIM = 0.4`), `Donut` passes its hot slice id, and the slice dim moved from 0.5 to the same 0.4. Checked in a browser on the Comparisons page, light and dark: hovering a slice dims the other legend entries, hovering a legend entry brightens its slice and fills the centre. `Donut.test.tsx` covers both directions. The other three charts are item 1 of section 4.

## 2) What is cool in the analytics graphs

| Chart | Where | Why it is good |
|---|---|---|
| Reel wires | `renderReels` (app.js:1526) | Bar chart of every Reel, ordered by date, coloured by log views. The top Reels get a thumbnail on a row above, joined to their bar by a curved wire with a white to colour gradient. `spread()` pushes thumbnails apart so none overlap; thumbnails that do not fit are dropped by rank. Period picker (all, year, month, week). |
| One heat ramp for everything | `HEAT`, `HEAT_HOURS`, `mix()` (app.js:9, 43) | Multi-stop ramp per theme, "more always looks like more". The same ramp colours bars, scatter dots, month bars and heat cells, so colour means the same on every chart. |
| Hours heatmap with a ramp legend | `drawHeat` (app.js:829) | weekday rows by 96 columns (15 minute bins), linear scale on purpose ("a quiet hour must look quiet"), and a colour bar under it with ticks at real view counts. |
| Publish-time heatmap with numbers in cells | `drawPublishHeat` (app.js:1974) | log1p scale (zeros allowed), median and `×n` printed inside a cell when it is wide enough, text colour flips with the cell brightness, empty cells faded to the grid colour. |
| Scatter with context | `drawReelScatter` (app.js:1786) | Log, linear or time axes. Dashed median split lines, quadrant captions, trend line, size by square root of count, and labels placed by trying offsets 0, +1, -1, +2, -2 lines until one does not hit a placed label. |
| Unfinished periods drawn as unfinished | `stripeBand`, `openMonthKey`, `drawMonthly`, `drawFollowers` | The running month gets a striped band, a dotted last segment and a hollow end marker. Matches the house rule that an estimate is never shown as confirmed. |
| Trait explorer | `renderTraitExplorer` (app.js:2551) | Diverging bars around a centre line (worse left, better right), a "Fiable / Incertain" badge from a permutation test (1500 shuffles, seeded), uncertain rows drawn at half strength with a hatched bar (a second channel besides colour), sortable headers, click a row to see its best and worst items. The heavy maths only runs when the block nears the viewport (`IntersectionObserver`). |
| Waterfall | `drawWaterfall` (app.js:990) | Total, rise and fall bars with level connectors. |
| Concentration curve | `drawConcentration` (app.js:1050) | Cumulative share on a log x axis with named marks ("top 10 pages = x %"). |
| Season grid | `drawSeason` (app.js:884) | Page rows by 12 months, each cell relative to that page's own peak. |
| Followers, indexed | `drawFollowers` (app.js:2108) | `indexed` mode rescales each series to 100 at its start so a small and a big account can share an axis. |
| Callouts | `events` in `drawLines` | A label with a leader line and arrowhead pointing at a data point. The arrowhead is functional (it marks a point), not decoration. |
| Outliers | `robustZ`, `findOutliers` (app.js:2023) | Median and MAD, `|z| >= 3.5`, plus a "hide outliers" switch. |
| Axis hygiene | `ticks`, `axisLabels`, `fitText` (app.js:95-130) | 1, 2, 5, 10 steps, a negative floor that uses one step on both sides of zero, nulls are gaps, label collisions drop the middle one and keep the last. |
| Hover on a picture | `chart-hover.js` + `chart_data.py` | A `.json` next to each PNG holds plot boxes (as fractions of the image), axis limits, points and bar rectangles. A pointer position maps to values, even under CSS zoom and on log axes. |

Also worth knowing: `collapseTail()` (app.js:708) folds the tail of a ranked list into "Autres (n)". Our donut screenshot already ends with "Autre"; a shared helper would make that a rule.

## 3) What we already have, and what is missing

`packages/charts` has `XYChart` (line, area, stack, crosshair, zoom, legend toggle, table twin), `BarChart` and `BarList`, `Donut` (with `half`), `Heatmap` (7 by 24, cells or dots), `StatTile`, `Sparkline`, `Meter`, `Map2D`, `ForceGraph`, `NodeEditor`.

Where we are ahead of the analytics app: SVG marks that are focusable with labels, a data-table twin on every chart, marker shapes as a second channel, tokens (`--ap-chart-1..8`) that follow skin, light and dark and the yellow filter, tests for the pure maths, and the zoom wrapper already ported (`ZoomPan`).

Missing, in the order they hurt:

- No link between legend and marks (section 1).
- No scatter or bubble chart, no waterfall, no diverging bars.
- `heatColor` is one colour mixed into the surface. No multi-stop ramp, no log option, no ramp legend, no numbers in cells.
- No partial-period marking (`XYChart` and `BarChart` show an unfinished month like a finished one).
- `XYData.values` is `number[]`, so no gaps (null) and no indexed mode.
- No outlier helper, no `collapseTail`.
- No range picker. I found no SegmentedControl in `packages/ui/src` (checked file names and `index.ts`), which W16 also asked for.
- No annotation or callout layer, no label placement helper.

## 4) Ranked port list

Sizes: S under half a day, M about a day, L more. All new maths goes in small pure files with tests next to them; all rendering stays SVG with the table twin, tokens and keyboard access.

1. **Linked highlight** (S). `Legend` takes `active` and `onActive`; each chart owns one `active` id. `Donut` first, then `BarChart`, `XYChart`, `Heatmap`.
2. **Partial period** (S). `partialFrom?: number` on `XYChart` and `BarChart`: striped band (SVG `<pattern>`), dotted last segment, hollow marker, and "in progress" in the tooltip and table row.
3. **Heat ramp tokens** (S to M). `--ap-chart-heat-0..5` per skin and mode in `@blue-design/tokens`; `heatColor(t)` reads the ramp; `RampLegend` with real ticks; `scale: 'linear' | 'log1p'` on `Heatmap`; value text inside a cell when wide enough, colour chosen for contrast.
4. **ScatterChart** (M). Log, linear and time axes, split lines, trend line, bubble size by square root, quadrant captions. Pure `placeLabels(points, widths)` with the offset search, tested.
5. **DivergingBars with confidence** (M). Pure `permutationGap(values, mask, seed)` with a seeded generator and tests; `weak` rows get half strength and a hatch; sortable header; lazy compute near the viewport.
6. **CalloutBars** (M to L). The reel-wires idea as a component: ranked or dated bars, thumbnails above, wires between. Pure `spread(centres, half, gap, lo, hi)` (app.js:1502) with tests. Fits "top pages" with og images. Needs a phone layout (fewer cards, or a list).
7. **Waterfall** (S to M).
8. **Range picker** (S). `SegmentedControl` in `packages/ui`, value in the URL (not `localStorage` as in the source), `aria-pressed`.
9. **Data options** (S). `null` gaps, `indexed`, percent stack, negative-aware ticks, `robustZ` and a "hide outliers (n)" switch, `collapseTail(data, max)` for donut and bars.
10. **Annotations** (M). Callout and event markers with a leader line, tested placement.
11. **Image export with hover sidecar** (L, later). Useful for share cards and posts: export any chart to PNG or SVG plus the JSON the hover needs. Probably belongs with the share-card generator, not here.

## 5) What not to copy

- Canvas drawing with no accessible alternative: no focusable marks, no table. Keep our SVG and table twin.
- `tip.innerHTML = html` (app.js:135), with escaping left to every caller. Our tooltips are React nodes.
- Hex palettes per theme in code (`SERIES`, `CHANNELS`, `HEAT`, app.js:9-33). Ours are tokens.
- Hit testing by writing onto objects and the canvas (`canvas._hit`, `step._box`). Keep hit areas as real elements.
- Reel bars are buttons, but their tooltip fires on `mouseenter` only, so a keyboard user sees nothing. Hover and focus must do the same.
- `Math.max(...array)` on big arrays (several `draw*` functions) can overflow the call stack on a long series.
- Range choices saved in `localStorage` only: a shared link will not restore the view (AGENTS.md section 11).
- One 3300-line `app.js`. Split by chart, one small file each.
- French strings inside drawing code. Messages go through the catalog.

## 6) Open questions for Alex

- Reel wires: build the generic `CalloutBars` (item 6) or keep it as an analytics-only chart until a second app needs it?
- The ramp (item 3): reuse the analytics ramp (dark purple to yellow to white on dark) or derive one from the mint accent so it follows skins?
