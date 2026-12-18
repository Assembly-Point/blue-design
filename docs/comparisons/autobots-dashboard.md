# Autobots dashboard vs Blue Design (scout-10)

Reference: autobots Overview at http://localhost:4790 (read-only, 191 open tasks, 66 projects). Code: `C:\Users\demersa\Documents\GitHub\autobots\ui\views\stats.js` (109 lines, SVG charts with no library), `ui\views\providers-overview.js`, `ui\views\activity.js`, `ui\components.js`.
Blue Design: `packages/charts/src/Stat.tsx` (StatTile, Sparkline, Meter), `BarChart.tsx` (BarChart, BarList), `XYChart`, `DataTable`, `packages/shell/src/Layout.tsx`. Live https://alderoberge.com/design/ and /design/demo.

Screenshots: `tmp/parity/2026-12-17-scout-autobots-dashboard-vs-blue-design/` (ref-home.png, ref-home-dark.png, ref-phone.png, ref-full.png, blue-design-home.png, blue-design-demo.png, blue-design-charts.png, blue-design-charts-dark.png).
Note: Blue Design charts demo could not be reached by --click-text (no "Charts" label on /design/demo); the dark Blue Design shot is not taken. Phone Blue Design dashboard not shot.

| capability | reference (autobots) | Blue Design | gap |
| --- | --- | --- | --- |
| Overview with "needs attention" triage list: grouped rows with count pill and per-group Retry, select-all, shift-click range, bulk retry/cancel/copy | yes, `Retry all` + per-group buttons | no dashboard page; DataTable has sort/search only, no grouped rows or bulk actions | high |
| KPI tiles with a 7-day bar mini chart inside one tile | yes (`kpi` in components.js, 7 bars + delivered counts) | StatTile + Sparkline exist, no bar mini chart in tile shown on the demo | med |
| Multi-series daily quality chart: legend, direct labels at line end, per-day hover `<title>`, 3 x-ticks | yes (qualityChart, tokenChart, dayLabel) | XYChart exists; per-day hover and direct labels not verified | med |
| Mobile bottom tab bar with badges (Home, Agents, Projects, Tasks, More) | yes, 390 px | not verified in shell; desktop sidebar only seen | high (verify) |
| Top toolbar: Ask AI, live state pill (Idle), Pause, Refresh | yes | Blue Design toolbar not compared | med |
| Sidebar nav with count badges (191, 66, 40, 18/20, 30% red) | yes | Layout tree has eye toggles, no count badges seen | low |
| Composer: textarea + project picker inside the box + Send | yes, on the home page | not compared on Blue Design | low |
| Demo/landing: Blue Design Components page with live controls and "Where each component lives" cards | n/a | yes, strong (controls, popups, Run in the demo links) | Blue Design ahead |
| Loading state | splash logo with blur | Blue Design demo loads fast; spinners showcased | parity |
| Console errors | 0 | 1 (401 resource on demo, not a UI gap) | check |

Reading of the reference code: charts are hand written SVG with a `<title>` per data point (accessible hover), `role="img"` plus aria-label on each chart, and rounded bar paths. Worth porting the per-point hover and aria pattern into Blue Design BarChart/XYChart (BarChart already has aria-label and tabIndex on bars).

Biggest gap: Blue Design has no operations dashboard (triage list with bulk actions). Build it from DataTable grouping + bulk bar, not a new library.
