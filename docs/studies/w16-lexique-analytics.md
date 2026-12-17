# W16: vvd-lexique and vvd-website-analytics, node displays, graphs, charts, dashboards

Read-only study. Only files seen via Grep/Glob and short Read excerpts. Worktree copies (`-seasonal-icons`) ignored. `node_modules` ignored.

## 1) Inventory

### vvd-lexique (`src/lexique/web/`)
| Feature | File | Key names |
|---|---|---|
| Force-directed word graph (canvas) | `src/lexique/web/index.html` (inline script, ~L140-480) | `S` state, `step()` physics (~L303), `frame()`, `draw()` (~L365), `fit()`, `kick()`, `toggleGroup()`, `#cv`, `#relayout` button, `#legend` |
| Category filter chips | `index.html` (~L483) | `.cat-chip`, `.chip`, `data-group`, `CATS`, `catColor()` |
| Occurrences dashboard (SVG line chart, bars, share bar, per-app bars) | `src/lexique/web/views.js` L53-124 | `renderOcc()`, `lineChart()`, `bars()`, `niceMax()`, `day()`, `.big3 .tile`, `.share`, `#shareLegend` |
| Review card with heard/correct diff and choice buttons | `views.js` L130-300 | `renderReview()`, `drawReview()`, `.choices`, `.choice.good/.bad`, `.upnext` (confidence-tinted rows via `--h` hue) |
| Quebec clusters view | `views.js` ~L397 | `renderQuebec()`, union-find grouping |
| Export and prompt preview | `views.js` ~L461-510 | `renderExport()`, `drawSheets()`, `drawPrompt()` |
| Explorer page | `src/lexique/web/explorer.html` | tests via node (`tests/test_explorer.py`) |
| Styles | `src/lexique/web/views.css` | `.views`, `.panel`, `.big3`, `.chart`, `.tip`, `.brow`, `.share`, `.legend`, `.rcard`, `.choice`, `.fixpop` |

### vvd-website-analytics (`interactive/`)
| Feature | File | Key names |
|---|---|---|
| Canvas chart engine (heatmap, hours, series, channels) | `interactive/app.js` L1-220 | `HEAT`, `HEAT_HOURS`, `SERIES`, `CHANNELS`, `mountCanvas()`, `ticks()`, `axisLabels()`, `fitText()`, `bind()`, `showTip()`, `watch()` (ResizeObserver), `section()`, `NEW_CHARTS` |
| Pan and zoom wrapper for every chart | `interactive/chart-zoom.js` | `enable(el)`, `zoomAt()`, `apply()`, `reset()`, `.zoom-frame`, `.zoom-bar`, `MAX = 8`, `is-zoomed` class |
| Chart and dashboard styles | `interactive/styles.css` | CSS vars `--bg --panel --panel2 --line --muted --accent --auto --suggest --danger`, `.tile`, `.hero`, `#legend`, `.zoom button`, `.kbd`, `.toast` |
| Facebook, reels and posts charts | `interactive/facebook.js`, `interactive/data.js` | Reel bar/wire plot (`reel-cards`, `reel-wires`, `reel-ylabels`, `reel-plot`) inside `app.js` ~L1500-1660 |
| Live globe | `interactive/live-globe.html`, `workers/live-globe/src/` | Not studied in depth |
| Changelog and status pages | `interactive/changelog.js`, `interactive/status.js` | Lists, not charts |

## 2) How the best ones work

**Lexique graph (`index.html`)**
- Spring and repulsion physics with a spatial grid (`CELL = 140`) so repulsion only checks neighbours.
- `alpha` cools by `0.985` per frame and the loop stops at `alpha <= 0.012`. `kick()` restarts it on interaction.
- Groups collapse and expand (`toggleGroup`); opened members start near their group, so the layout does not jump.

**Lexique occurrences (`views.js`)**
- `lineChart()` builds one SVG with a gradient area, dashed grid, and an invisible `#hit` rect. Pointer moves drive a crosshair, dot and HTML tooltip.
- `bars()` rows are `<button>`s with a rank, a bar scaled to the max, and a value. Clicking a row opens the graph (`LX.showGraph`), so the chart links back to the data.
- `niceMax()` rounds the y-axis top to a clean value.

**Analytics canvas engine (`app.js`)**
- `mountCanvas()` sizes to the parent with `devicePixelRatio` capped at 2. `watch()` re-draws on `ResizeObserver`, so charts follow layout changes.
- `ticks()` picks 1, 2, 5 or 10 times a power of ten. `axisLabels()` drops colliding labels.
- `bind()` maps pointer position to a hit test and corrects for CSS zoom with `canvas.offsetWidth / rect.width`.
- Theme palettes: `HEAT` and `HEAT_HOURS` each have light and dark stop tables, and `SERIES` and `CHANNELS` are per theme. Colours are read from CSS vars through `colors()`.

**Analytics zoom (`chart-zoom.js`)**
- One shared module wraps any `.chart` or `.chart-image`. Ctrl/Cmd+wheel, pinch, drag, double-click, and `+ - 0` keys all work.
- Plain wheel scrolls the page unless zoomed or Ctrl is held, so the page is not trapped.
- Zoom is not persisted, so each chart opens at full view.

## 3) Flaws and what to avoid

- Lexique graph `<canvas id="cv">` has an `aria-label` but no text or list alternative. Keyboard users cannot reach individual nodes; only `tabindex="0"` on the canvas.
- Lexique `renderOcc()` replaces the whole `root.innerHTML` on every range change and on each load (no keyed update, no cache).
- Lexique `lineChart()` uses `id="lg"`, `id="cx"`, `id="cd"`, `id="hit"` as fixed IDs. Two charts on one page would collide.
- Analytics `app.js` writes `tip.innerHTML = html` (L135). Escaping depends on each caller; the file's own comment says labels come from visitor data, so this must be checked per call.
- No `prefers-reduced-motion` check found in `app.js` in the greps run. The lexique `frame()` loop and the `.rprog i` / `.upnext` transitions are not gated either.
- Chart colours in lexique are CSS vars through `LX.catColor()` (`--c-<cat>`), so a missing `--c-*` var falls back to `--c-general`, silently.
- Analytics headers ship `Lexend` as the font via `@font-face`/`font-family: Lexend` (styles.css L2-8); a fallback stack exists only for the body.

## 4) Design tokens seen

Lexique (`views.css`, `index.html` theme vars):
- Radii: 999px pills, 8, 9, 10, 12, 14, 16, 20px. Panels 16px, review card 20px, `.views` 12px.
- Shadows: `0 6px 20px #0005` (tip), `0 10px 40px #0002` (review card), `0 12px 40px #000a` (fix popover).
- Spacing: panel padding `16px 18px`, grid gaps 12 to 18px, page padding `26px 20px 70px`.
- Font: `ui-monospace, SFMono-Regular, Consolas` for prompt box; body inherits.
- Colour: `--accent`, `--auto` (green, correct), `--suggest` (amber, variant), `--danger`, `--muted`, `--panel`, `--panel2`, `--line`. Category colours `--c-mine`, `--c-person`, etc.
- Confidence hue: `hsl(var(--h) 70% 50%)`, with `--h` = confidence × 120 (red to green).

Analytics (`styles.css`):
- Dark bg `#121218`, card `#191820`, accent `#7aa2ff`, ok `#4ade80`, bad `#f87171`, warn `#fbbf24`. Light: bg `#faf8f5`, accent `#2563eb`.
- Rail width 272px, top bar 48px, status bar 32px.
- Font: Lexend, fallback `"Segoe UI", sans-serif`.
- Series palette (dark) `#c4b5fd #f0abfc #fbbf24 #5eead4 #93c5fd #a1a1aa #fdba74 #e9d5ff`.

## 5) Port to React notes

- `<LineChart data={{day, n}[]} height={210} aria-label />`: state `hover index`. Uses `niceMax`, `day`. Tooltip is an HTML overlay positioned in percent.
- `<RankedBars rows={{label, value, color, href?}[]} />`: each row a `<button>`; props `onSelect(row)`. Keeps rank, bar width `max(3, v/max)`.
- `<ShareBar segments legend />`: flex segments plus a legend with `%`.
- `<StatTiles items />`: `big3` grid.
- `<SegmentedControl options value onChange />` (for `7 / 30 / 90 jours`), with `aria-pressed`.
- `<ZoomFrame>`: wraps a chart. State `{scale, x, y}`; wheel handler needs `{passive: false}`; `useLayoutEffect` for clamp; `ResizeObserver` for resize.
- `<CanvasChart draw(ctx, size) hit(x, y) />`: uses `ResizeObserver`, DPR cap of 2, and `useEffect` for draw. Keep draws out of React state.
- `<ForceGraph nodes edges groups />`: physics in a `useRef` loop (`requestAnimationFrame`), not React state. Expose `kick()` via ref. Props `onSelect`, `filter`.
- `<CategoryChips categories value onChange />`: uses `--c-*` token per category.
- State to hoist: `days` (in URL, per the project's URL-state rule), `category filter`, `selected node`, `zoom` (not persisted, per source).

## 6) Variants worth offering

1. **Keyed table + chart pair**: each chart paired with its sortable table (AGENTS.md rule) instead of tooltip-only reading. Strongest accessibility.
2. **Static SVG charts (no canvas)**: keeps the lexique `lineChart` approach; crisp text, easy to test, no pointer-hit maths.
3. **Canvas force graph with list fallback**: the lexique graph plus a keyboard-navigable node list beside it, fixing the flaw in section 3.
4. **Heatmap by hour and weekday**: the analytics `HEAT_HOURS` scale as a 7×24 grid, with a legend ramp.
5. **Confidence-tinted queue rows**: the lexique `.upnext .conf` hue gradient as a sorted review queue on any list.

## Scope notes
- Only `interactive/app.js` L1-220, `chart-zoom.js` L1-60, `styles.css` tokens, and `index.html` / `views.js` / `views.css` excerpts were read.
- Not studied: `reputation/`, `jouer/`, `reports/`, `live-globe` UI, and the full `app.js` body.
