# Comparison: vvd-calendrier and vvd-smart-dashboard vs Blue Design

Scout: scout-14, task 2026-12-17-scout-vvd-small-apps-vs-blue-design. Method: read reference source and READMEs; screenshots of the live reference (villevd.ca/calendrier) and the live Blue Design components page. The vvd apps were NOT launched (launch-app.mjs has no entry for them, and vvd-calendrier needs wrangler plus local D1). Dashboard was compared from README and file list only, no screenshot. Treat its rows as provisional.

Screenshots:
- Reference: `tmp/parity/2026-12-17-scout-vvd-small-apps-vs-blue-design/ref-calendrier.png` (feed view, live)
- Blue Design: `tmp/parity/2026-12-17-scout-vvd-small-apps-vs-blue-design/blue-design-components.png` (components page; the page logged one 401 console error)

## vvd-calendrier (public/calendar.js, public/calendar.css, public/graph.js, public/sheet-view.js)

| capability | reference | Blue Design | gap |
| --- | --- | --- | --- |
| Gantt wheel and pinch zoom, day to hour detail | calendar.js `bindGanttZoom` (l.1107), zoom levels via `ganttZoomLevel`, hour bars when zoomed in (`ganttSpan`, l.332) | `packages/data/src/Gantt.tsx` fixed `dayWidth` prop, no zoom | high |
| Gantt pan with mouse drag and middle button, months only changed by buttons | `bindGanttPan` (l.1171) | horizontal scroll only | med |
| Resizable label column in Gantt | `bindGanttLabelResize` (l.1228) | fixed `LABEL_W` | med |
| Gantt parent rows with collapsible children | calendar.js l.801-807 (`gantt-child`, aria-expanded) | flat rows, one per task | med |
| Gantt today marker, shade for past and today, jump to today | calendar.js l.749-770, `jumpToToday` | none | med |
| Gantt bar progress and estimate dates | calendar.js l.820 (estimate date) | progress bar with role img and aria-label (Gantt.tsx l.60-68) | Blue Design ok on progress; estimate text missing |
| Calendar month and week, navigation | calendar.js l.473-474 (aria-label per day, aria-current today) | `Calendar.tsx`: month and week, prev/next, today, aria-live title | Blue Design ok |
| Calendar keyboard navigation (arrows, /, Escape) | document keydown `/` focuses search (l.246), search combobox with aria-activedescendant (l.161-191) | `Calendar.tsx` has no keyboard handling (0 hits) | high |
| Event dialog with full detail, aria-labelledby, close label | calendar.js l.616-619 | `Calendar.tsx` dots only; `onSelectItem` returns id | high |
| Per-event ICS download | calendar.js l.700-716 (`eventsIcs`) | none in data package | low |
| Persist view, filters, search and period in URL and localStorage | README: address beats saved state; view-state.js, period.js | `packages/data` has no URL state | med |
| Feed of event cards with image, date, category, add-to-calendar and copy-link | calendar.js feed cards (screenshot) | none (no card feed) | med |
| Search with recent searches and suggestions | calendar.js l.125-191 | none in data package | med |
| Export CSV, JSON, Excel, ICS from the toolbar | calendar.js l.50-53, table-export.js | `DataTable` (packages/charts) export not checked | low, check |

## vvd-smart-dashboard (web/src/components/glance, screens, views, weather)

Provisional, from file list and README (glance board, live map, roadworks, news, gas prices, Stream Deck remote, kiosk screens, auto dim, nightly sleep, seasonal decor).

| capability | reference | Blue Design | gap |
| --- | --- | --- | --- |
| Glance board: one-screen clock, weather, next events, news, services | `components/glance/GlanceBoard.tsx`, ClockBlock, WeatherCard, EventsCard, ServicesCard | `Stat` tiles (packages/charts/src/Stat.tsx, 175 lines), no board layout | high for kiosk users |
| Hourly strip with sunrise and sunset | `weather/HourlyChart.tsx`, `ForecastCard.tsx` | `BarChart`, `ChartShell` (no sun times) | med |
| Live 2D and 3D maps with overlays | `MapCard.tsx`, `Map3dWidget.tsx` | `Map2D` (packages/charts), 3D via `@blue-design/three` | med |
| Kiosk screens by direct link (/meteo, /evenements) | `components/screens/*`, `ScreenFrame.tsx` | none | med |
| Night sleep schedule and ambient dimming | README feature list (not verified in source) | none | med, verify |
| Heatmap, seismic and temperature anomaly panels | `SeismicBoardPanel.tsx`, `TempAnomalyPanel.tsx` | `Heatmap.tsx` exists | low |
| Context menu per app area | `AppContextMenu.tsx`, `CommandSearch.tsx` | `packages/commands` palette and context menus exist | Blue Design ok |

## Key findings
1. Gantt in Blue Design is read-only and fixed scale. vvd-calendrier zooms, pans, resizes labels and shows hours. That is the largest single gap for a Gantt user (priority 1).
2. Calendar in Blue Design has no keyboard and no event detail. Users of the reference can search with `/` and open a dialog per event (priority 1-2).
3. Dashboard glance board and kiosk screens have no Blue Design counterpart. Priority 2-3 depending on whether a kiosk app moves to Blue Design.

## Implement tasks filed
See `docs/pending/` for the tasks with the prefix `implement-` created from this scout (listed by the scout's final report).
