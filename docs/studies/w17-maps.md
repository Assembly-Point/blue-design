# W17 study: maps (vvd-map and vvd-interactive-map)

Read-only study. Only files read are cited. Paths are relative to each repo root.

## 1) Inventory

### vvd-interactive-map (plain JS, no build step)
- `index.html`: loads Leaflet 1.9.4 from unpkg with SRI (lines 14, 137). Loads `data/events.js`, `filters.js`, `icons.generated.js`, `icons.js`, `app.js`. Markup: `#quartierFilter`, `#categoryBtn` / `#categoryPanel` (category dropdown), `#themeBtn`, `#upcomingOnly`, `#timeline` / `#timelineTrack`, `#map`, `aside#panel` with `#panelContent` and `#panelNav`, `#legend`, `#emptyState`, `#toast`, `#refreshBtn` / `#refreshPanel`, `#chatbotBtn` / `#chatbotPanel`.
- `app.js`: `initMap()` (line 114) uses `maplibregl.Map` with demo style `demotiles.maplibre.org`, center `[-78.0, 48.1]`, zoom 10, `hash: true`.
  - Clustered GeoJSON source `state.geojsonSource` (`cluster: true`, `clusterMaxZoom: 14`, `clusterRadius: 50`, tier counters in `clusterProperties`).
  - Layers: `clusters-layer` (step-sized circles), `cluster-count-layer` (symbol), `geojsonLayer` (zoom-interpolated circles colored by `_color`), `selected-event` (yellow highlight, filter by id).
  - Click cluster: `getClusterExpansionZoom` then `easeTo` (line 139). Click point: `selectEvent(id, {flyTo:false})` (line 149).
  - Filters: `matchesFilters`, `isHiddenAsPast` (lines 303-310); `setupFilters` (331); `updateList` (359).
  - Right panel: `renderPanel(ev)` (471) builds HTML by template string; `openPanel`/`closePanel` (505-513); prev/next `navigatePanel` (543); `selectEvent` (596) sets `history.replaceState` to `?event=<id>`; `handleUrlParam` (632).
  - Calendar export: `generateIcsContent` (391), `downloadIcsFile` (455). Copy link: `copyEventLink` (626). Toast: `showToast` (36).
  - Config: `TIER_LABELS`, `TIER_COLORS` (1 green, 2 blue, 3 red), `CATEGORY_COLORS`, `TYPE_SHAPES` (lines 65-84).
- `style.css`: CSS variables in `:root` (lines 1-53), with dark mode via `prefers-color-scheme` and `[data-theme="dark"]`. Timeline (`.timeline`, `.tl-marker`, `.tl-tooltip`, `.tl-today-line`, lines 125-185). Panel slide (`.panel`, transform transition .22s, line 200). Category dropdown (`.category-panel`, lines 91-124). Legend (`.legend`, line 267). Empty state (278). Refresh panel (301).

### vvd-map (TypeScript monorepo: React + Vite + three.js + MapLibre)
- `apps/web/src/map/MapView.tsx`: mounts one renderer per mode (2D default; 3D via dynamic `import('@vvd-map/render-3d')`). Exposes `MapViewHandle` (`getCamera`, `setCamera`, `zoomBy`, `screenshot`). Camera change is debounced 250 ms (`CAMERA_SETTLE_MS`). Click passes `hit.feature` to `onFeatureClick`. Renderer is destroyed and camera handed over on unmount.
- `apps/web/src/map/customLayers.ts` (+ test): custom layer registration (not read in depth).
- `apps/web/src/data/buildLayers.ts` (+ test): turns plugin data into `LayerSpec[]`.
- `apps/web/src/ui/FeaturePanel.tsx`: full-height detail aside for `"<pluginId>:<featureId>"` item in URL. Exports `parseItem`. Shows title, description, source, freshness (`formatUpdated`), and "open source" link.
- `apps/web/src/ui/LayersPanel.tsx`: grouped-by-category checkbox list. Each row has a colour swatch (`swatchFor`), a name, and a status line (`statusLine`: loading, error, empty, count plus fetched time).
- `apps/web/src/ui/CategoryBar.tsx`: bottom bar of toggle buttons (`BAR_CATEGORIES`: alerts, events, sales, weather, gas, works, news). `aria-pressed`, count badge, hidden when no plugin.
- `apps/web/src/ui/TopBanner.tsx` and `banner.ts`: `pickTopBanner` by severity, dismissals persisted in sessionStorage under `vvd-map:banners-dismissed:v1`.
- `apps/web/src/ui/ClockChip.tsx`: clock chip.
- `apps/web/src/styles.css`: `--vvd-*` tokens (lines 2-27), chrome tokens (305-309).
- `packages/render-2d/src/renderer2d.ts`: MapLibre-based 2D renderer. `basemap` `dark` or light via `buildBasemapStyle`, `setStyle` on switch, `pick()` uses `queryRenderedFeatures` (line 230), cursor becomes pointer on hover (line 224), `lowPower` option lowers pixel ratio and disables antialias.
- `packages/render-2d/src/layer-translate.ts`: maps `LayerSpec` to MapLibre layers, ids `specId#part`, icon images with `vvd-icon:` prefix, default colour `#f2c14e`.
- `packages/render-2d/src/particles-overlay.ts` and `particle-sim.ts`: canvas overlay with `requestAnimationFrame`, rain, snow, smoke, wind. Capped at 600 particles.
- `packages/render-2d/src/hit.ts`: `pickTopmost`, `findHitFeature`.
- `packages/render-2d/src/layer-diff.ts`: fingerprint diff so only changed layers are rebuilt.
- `packages/render-3d/src/renderer.ts`, `scene.ts`, `camera.ts`, `controls.ts`, `lod.ts`, `layers-geo.ts`, `layers-model.ts`, `layers-particles.ts`, `tile-decode.ts`, `tiles.ts`: three.js stage (WebGL, sky dome, sun shadows, PCF soft shadows), OrbitControls, `THREE.Raycaster` for picking, LOD per tile (`lodFor`, `nearestReady`), GLB model cache, particle buffers capped at 12000.
- `packages/draw/src/controller.ts`, `features.ts`, `geometry/*`: drawing and edit tools (`setTool`, `setStyle`, `setLabel`, `setShapes`).
- `apps/web/public/tiles3d/` is gitignored (`.gitignore` line 8). Binary tiles are not in git.

## 2) How the best ones work, and what makes them good

- **vvd-map `MapView` (renderer swap with camera handover).** The renderer is created once per mode, and the camera is read from the old one on unmount and passed to the new one. Layers flow through a ref, so changing them does not recreate the map. Heavy 3D code loads only on demand. Result: 2D/3D switch keeps the view.
- **vvd-map `renderer2d` + `layer-diff` (incremental layers).** Fingerprints compare previous and next specs, so only changed layers are re-added. Hit testing uses `queryRenderedFeatures` on the layers that actually exist, then `pickTopmost` by declared `order`. Particles run on a separate canvas so MapLibre does not redraw every frame.
- **vvd-interactive-map event selection and URL state.** One function (`selectEvent`) updates panel, highlight layer, marker class and URL (`?event=`). Prev/next panel navigation follows the filtered list. Closing removes the URL param. A shared link restores the view.
- **vvd-interactive-map clusters with tiered counts.** `clusterProperties` counts tier 1, 2, 3 per cluster. Colour steps by `point_count` (10, 100). Clicking a cluster zooms to its expansion zoom.
- **vvd-map `FeaturePanel` and `LayersPanel` status lines.** Every source row says what it is, how many items, when it was fetched, and the error state, which matches the "a number says where it comes from" rule in AGENTS.md section 11.
- **vvd-interactive-map timeline CSS (`.tl-marker`, `.tl-today-line`).** Urgency bands, hover scale, dimmed non-matches and a today line are described in CSS. Note: no JS renders it (see flaws).

## 3) Flaws and what to avoid

- **vvd-interactive-map map library mismatch (serious).** `app.js` line 6 and `initMap()` (line 115) use `maplibregl`, and the style is `demotiles.maplibre.org`. `index.html` loads only Leaflet 1.9.4 (lines 14, 137). No MapLibre script or CSS is loaded in the repo. The map probably fails at load. Leaflet CSS is still used by `.leaflet-container` (style.css line 188). The comment on line 6 says "OSM tiles", but the URL is the MapLibre demo style.
- **vvd-interactive-map dead code.** `state.markers` is read in `closePanel` (508-509) and `updateSelectedMarker` (621) but never set. The timeline (`#timeline`, `#timelineTrack`, `.tl-*` CSS) has no JS that fills it.
- **vvd-interactive-map unescaped HTML.** `renderPanel` (line 495-496) puts `ev.source.documentUrl` and `ev.source.councillorPageUrl` into `href` without `escapeHtml`. Only `title`, `quartier`, `summary` are escaped. Untrusted URLs could be `javascript:` URLs.
- **vvd-interactive-map stale comment.** `app.js` line 118: "OSM-based demo style" points to a MapLibre demo, not OSM.
- **vvd-map 3D bundle weight.** Tile assets are large (`public/tiles3d` holds many jpg and bin files; size not measured). Gitignored, so the repo stays light, but a fresh clone has no 3D data.
- **vvd-map basemap hard-coded.** `MapView` passes `basemap: 'dark'` (line 86) on every start. No light/dark switch from the app. The PMTiles self-host path is a TODO (renderer2d line 76).
- **vvd-map copy is partly French-only in code.** `Locale = 'fr' | 'en'` (messages.ts line 3) with default `fr`. Font list in layer-translate uses `Noto Sans Regular`, which requires the glyph server to serve it.
- **Avoid:** `innerHTML` with event data (interactive-map), uncapped particle counts, rebuilding all layers on each state change (use fingerprints), and CSS for features with no JS behind them.

## 4) Design tokens seen

vvd-interactive-map (`style.css` lines 1-53):
- Light: `--bg #f6f6f8`, `--panel #ffffff`, `--border #e4e4e9`, `--text #17181c`, `--muted #6b6d76`, `--accent #2f5bff`, `--danger #d1453b`, `--success #1f9254`.
- Tiers: `--tier-urgent #e5484d`, `--tier-upcoming #f5a623`, `--tier-muted #9aa0ab`.
- Dark: `--bg #0e0f13`, `--panel #17181f`, `--border #2a2c36`, `--text #eeeef2`, `--muted #9698a3`, `--accent #5b7dff`.
- Shadow: `0 1px 2px rgba(20,20,30,.04), 0 8px 24px rgba(20,20,30,.06)` (dark: higher alpha).
- Font: system stack (`-apple-system`, Segoe UI, Inter, Roboto). Antialiased. Transitions .15s, panel .22s.
- Category colours (`CATEGORY_COLORS`): #e65100, #6a1b9a, #00695c, #37474f, #2e7d32, #c62828, #b71c1c, #4a148c, #1b5e20, #0d47a1, #424242.
- Cluster colours: #51bbd6, #f1f075, #f28cb1 (MapLibre default palette). Selected highlight: #ffd600.

vvd-map (`apps/web/src/styles.css` lines 2-27 and 305-309):
- Light: `--vvd-bg #f3f5f8`, `--vvd-surface #ffffff`, `--vvd-surface-hover #e7ecf3`, `--vvd-surface-active #dce6f5`, `--vvd-border #cfd7e3`, `--vvd-text #142033`, `--vvd-muted #526176`, `--vvd-accent #14539a`, `--vvd-success #166534`, `--vvd-error #991b1b`.
- Dark: `--vvd-bg #0e141f`, `--vvd-surface #172030`, `--vvd-surface-hover #223047`, `--vvd-surface-active #273d5e`, `--vvd-border #31415a`, `--vvd-text #edf2f7`, `--vvd-muted #9eb0c8`, `--vvd-accent #4c93e6`, `--vvd-success #4ade80`, `--vvd-error #f87171`.
- Chrome (map overlay): `--vvd-chrome rgba(15,23,36,.88)`, `--vvd-chrome-text #e8edf5`, `--vvd-chrome-muted #9aa8bb`, `--vvd-chrome-hover rgba(255,255,255,.12)`, `--vvd-chrome-active rgba(120,170,235,.28)`.
- Default layer colour `#f2c14e` (layer-translate.ts line 12).

Radii and spacing were not extracted in this pass.

## 5) Port to React notes

- `MapView({ initialCamera, mode, layers, lang, onCameraChange, onFeatureClick })`, forwardRef with `MapViewHandle { getCamera, setCamera, zoomBy, screenshot }`. State: `status: 'loading' | 'ready' | 'error'`. Keep refs for camera and layers. Debounce camera at 250 ms. Mode switch recreates the renderer. Load 3D with `React.lazy` or dynamic import.
- `LayersPanel({ plugins, enabled, states, byPlugin, layerErrors, lang, now, onToggle, onClose })`. Source state comes from TanStack Query, UI state (enabled ids) from Zustand, `now` from a clock hook.
- `CategoryBar({ plugins, enabled, states, lang, onToggleCategory(ids, on) })`. Pure. Use `aria-pressed`.
- `FeaturePanel({ item, plugins, states, lang, now, onClose })`. `item` is the URL param `"<pluginId>:<featureId>"`. Use `parseItem` as-is.
- `TopBanner({ banners, lang })` with `pickTopBanner` and dismissals stored in `sessionStorage` (`vvd-map:banners-dismissed:v1`).
- Map store (Zustand): `{ mode, camera, selectedItem, enabledIds, filters }`, synced to URL params.
- Event panel with prev/next: `{ ids: string[], index }` derived from the filtered list, not stored separately.
- Particle overlay: a `<canvas>` child with `requestAnimationFrame`, cleanup on unmount. Cap particles.
- Drawing (`packages/draw`): `createDrawController` is framework-agnostic, wrap in a `useDraw()` hook.

## 6) Variants worth offering

1. **Urgency timeline strip** (from vvd-interactive-map `.tl-*`): horizontal scroll of dated markers coloured by tier, with today line and hover tooltip. Needs the JS that is missing today.
2. **Tiered cluster bubbles**: count-stepped sizes and colours, with tier-mix ring per cluster.
3. **Slide-in detail panel with prev/next** (vvd-interactive-map): full-height right panel with keyboard-friendly prev/next.
4. **Frosted chrome over the basemap** (vvd-map `--vvd-chrome`): translucent overlay bar and panels over the map.
5. **Bottom category bar with counts** (vvd-map `CategoryBar`): toggle chips with live counts, instead of a side list.
