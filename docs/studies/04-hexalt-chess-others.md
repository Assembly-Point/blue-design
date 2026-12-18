# Blue Design study 04: Hexalt, Chess, and the other Assembly Point repos

Read-only study. Paths are relative to `C:\Users\demersa\Documents\GitHub\`. Excerpts were read, not whole files. Where a point was only located (not read), it is marked "located only".

Note: `Chess` and `chess-experience` are two checkouts with different HEADs (`fdb4a1b` vs `1f69433`) and near-identical file trees. Treat `Chess` as the reference copy.

---

## 1. Hexalt-1 (Next.js, Hexalt game and rules booklet)

### Graphics and quality settings (Performance tab)
- Files: `Hexalt-1/src/components/sim/play-graphics-settings.tsx`, `use-play-graphics-prefs.ts`, `src/lib/play-graphics-prefs.ts`, `src/lib/play-gl-quality.ts`, `src/lib/play-anim-quality.ts`.
- Presets: `PLAY_GRAPHICS_PRESETS = ["auto","low","medium","high"]`. Other keys: `shadows`, `antialias` (toggles), `resolution` (DPR cap, `[0,0.5,0.75,1,1.5,2]`, 0 = preset default), `motion`, `fpsCap` (0 = uncapped), `foxes`, `rabbits`. `play-gl-quality.ts` maps `low/medium/high` to `CONSERVATIVE`/`BEEFY` configs; `resolvePlayGl(getPlayGlQuality(), prefs)` merges auto-detected quality with the user's overrides.
- Persisted per device. `sanitize`-style parser falls back to defaults per key (`pick(...)`), so a corrupt entry never breaks the page.
- Best: auto plus manual override is a clean model. Each setting falls back individually. The UI shows the resolved "active" value next to the choice.
- Flaws: the "Performance" tab mixes player-facing toggles with a live FPS panel (`PerformancePanel.tsx`), and game-specific keys (foxes, rabbits) sit in the same schema. Extract the pattern, not the keys.

### Shared setting controls (best reusable piece)
- File: `src/components/sim/play-setting-controls.tsx`.
- `SettingRow({label, hint, icon, children})`: label left, control right, wraps on narrow widths (`flex-wrap`, `ml-auto`, `min-w-0`). `Segmented<T>` (iOS-style segmented control, generic over string | number). `Switch`.
- Best: one row component keeps every setting visually identical, and the hint line is optional. Strong candidate for Blue Design "setting row" and "segmented control".
- Flaw: it uses Tailwind utility classes and a `bg-muted`/`text-muted-foreground` token set (shadcn-like). It needs the Blue Design token mapping before it can be copied.

### Audio
- Music: `src/components/sim/play-music-volume-button.tsx` is a cycle button (`cyclePlayMusicVolume`, `hydratePlayMusicVolume`, `subscribePlayMusicVolume`) with an icon per level (`MusicVolumeIcon`). Volume: `play-volume-button.tsx`.
- No real mixer with sliders was found. SFX is spread across `game-over-overlay`, `HexBoard3D` and others. Located only: a single `sfx` term in `src/components/sim/*`.
- Flaw: a cycle button hides the level. Users cannot see the value before they click. Do not copy this as the mixer. Use the Chess mixer (section 2) instead.

### Experimental features switch
- Located: `src/components/sim/SimHud.tsx` line ~409 (`copy.experimental`), `src/lib/booklet-experimental.ts` (booklet-only toggles, persisted under a storage key), `src/components/print/experimental-panel-meta.ts`, `RulesV2Toolbar.tsx`. Experimental colour variants are commented in `play-boat.tsx`, `play-protection-dome.tsx`.
- Best: experimental flags are separated from house rules, with a comment that says so (`booklet-experimental.ts`: "change how the game plays" vs "these change how it looks"). This is a good pattern for Blue Design: a labelled "Experimental" group, separate from core settings.
- Flaw: no visible "Experimental" badge in the settings list was confirmed. Keep the group label in the Blue Design version.

### Credits page
- Files: `src/app/credits/page.tsx` (route, metadata with `SITE_NAME`), `src/components/credits/CreditsRoll.tsx` (roll), `CreditsCarousel.tsx`, `CreditsLogoLine.tsx`, `src/app/credits.css`.
- Best: the page is a data-driven roll (concept, special thanks, playtesters), with the logo line as a separate component. Good model for a Blue Design "credits" page.
- Flaw: animated roll. It needs a reduced-motion fallback and a static view. Only the file split was read, not the motion CSS.

### Notifications and toasts
- `src/components/layout/new-version-toast.tsx` (`NewVersionToast`): update banner. Located only: other toasts in `src/components/layout`.

### Mobile
- `src/lib/play/board-orbit-pointer.ts` handles pointer input. `src/app/rules-booklet.css` has a phone preview breakpoint. Pattern: layout switched per preview ("preview-phone" CSS files in `src/app/rules/`).

### Tokens and i18n
- `src/app/globals.css`: colour and radius tokens (`--background: #f3ead8` for the paper theme; radii derived from `--radius`: `--radius-sm` = 0.6x, `--radius-md` = 0.8x, `--radius-lg` = 1x, `--radius-xl` = 1.4x). Fonts: `--font-ui` (Lexend) with `--font-mono` (Geist Mono).
- Best: radii derived from one base value. This is the cleanest scale found in the set.
- i18n: `src/components/locale/locale-provider.tsx` (`LocaleProvider`, `useSiteLocale`). Static export: the first client render is EN so prerender matches. Copy is in `src/lib/play/play-graphics-copy.ts` and similar `*-copy.ts` files (one function per locale, `playGraphicsCopy(locale)`).

### Credits / 404 / status
- `src/app/not-found.tsx` and `src/app/status/` exist (not read in depth). `src/app/error.tsx`, `global-error.tsx`.

---

## 2. Chess (Vite and TypeScript, chess app) and chess-experience

### Settings page and theme
- Files: `Chess/src/settingsPage.ts` (the `/settings` page, short), `Chess/src/ui/appTheme.ts`, `Chess/src/style.css` (tokens).
- `APP_THEMES` = classic, nodes, engine, studio, glass. `MODES` = dark, light, system. Applied as data attributes on `<html>` (`applyAppTheme`). `watchSystemScheme()` follows the OS. `pickTheme` and `pickMode` fall back to defaults, so unknown saved values are safe.
- Best: theme (token set) and mode (light/dark/system) are two independent axes, stored separately. The `choices(host, items, current, pick)` helper renders a `aria-pressed` button group and re-renders on click. Small and dependency-free.
- Flaw: the page is a bare DOM script. It has no sidebar, no sections, and only a "Reset saved data" button. The Chess settings page is a thin base, not a model for a full security or settings page.
- Tokens (`style.css`): `--line`, `--text`, `--text-dim`, `--signal`, `--amber`, `--ok`, `--bad`, font `--font-ui` = Chakra Petch, `--font-mono` = IBM Plex Mono, a `--u` unit multiplier for scaling (`--t-xs` ... `--t-xl` = `calc(Npx*var(--u))`), `--radius: 4px`, `color-scheme: dark`, paper colours for printing. Best: a global `--u` scale for text. Flaw: a dark-only base with light overrides added later.

### Audio mixer (best audio model in the set)
- Files: `Chess/src/scene/mixer.ts` (class `Mixer`), `Chess/src/scene/mixer.test.ts`, `Chess/src/ui/sfx.ts`, `Chess/src/ui/menubar.ts` (entry "Mixer…", line ~98).
- Model: `MixState = {master, muted, ambience, sfx, music, narration, narrationMuted}`. Buses: ambience, sfx, music, narration. `gain(bus)` = 0 when muted, else `master * bus`. `set(key, value)` clamps to [0,1]. Raising the narrator slider un-mutes the narrators. Persisted under `cx.mixer.v1`, defaults merged with saved JSON. Listeners notified on commit.
- Best: one global mixer with per-bus gains, master, mute, and a separate "narrators muted but level kept" flag. Every audio sink reads `gain(bus)`, so no sink needs to know about the others. Versioned storage key. Unit tests exist.
- Flaws: the mixer has no UI section in the settings page. It opens from the menubar as a menu. Defaults are hard-coded in code (`DEFAULTS`). Clamp is silent on bad input (fine, but not reported).

### Performance panel and advisor
- Files: `Chess/src/ui/perfPanel.ts` (class `PerfPanel`, with "Export trace" as Chrome trace JSON), `Chess/src/ui/perf.css`, `Chess/src/core/perfAdvisor.ts` (`suggestions(sample)`, `PerfAdvisor` class), tests `perfAdvisor.test.ts`, `perfPanel.test.ts`.
- Advisor: `SLOW_MS = 24` (about 42 fps), `SUSTAIN_MS = 4000` (struggle must last 4 s before a tip), `GAP_MS = 45000` (minimum gap between notifications). Each `Tip` has `saves`, `auto` (safe to apply and offer Undo), and `actions` (`lite`, `hide-nodes`, `quality-low`, `open-perf`, ...). Tips are sorted costliest first.
- Best: the advisor is the strongest UX idea in the set. It does not nag: sustained slowness, rate-limited, each tip names the saving in ms and offers a one-click fix with Undo. Excellent pattern for Blue Design "suggestion toast".
- Flaws: `perfPanel.ts` is imperative DOM (`el(...)`, `withIcon`), so it is not a component. Needs a port to the target stack.

### Render settings (viewSettings)
- `Chess/src/ui/viewSettings.ts`: `PRESETS` (low/medium/high), `SHADOW_MAP` (off = 0, low = 512, high = 2048), `pixelRatio(scale, dpr)`, `dueFrame(now, last, fps)` for FPS caps, save and load to localStorage, `initializeSettings()`. Display toggles: coords, legalMoves, hints, lastMove, frusta, flip. Best: the render scale and FPS cap are simple numbers with a clear cap rule. Flaw: the render settings and display toggles share one object, so a reset of one resets both.

### Charts (Elo and model)
- `Chess/src/ui/eloGraph.ts`: strength picker. Slider value placed on a normal-curve of ratings with rank bands (Beginner to Super GM) under the axis. The header notes the curve is illustrative, not a measured census. Good: the note states the source and freshness.
- `Chess/src/ui/modelChart.ts` (`openModelChart`), tests `modelChart.test.ts`.

### Splash, menus, scaling
- `Chess/src/ui/splash.ts` (uses `mixer` and `BUILD` for the version line, `ago()` for backups). `Chess/src/ui/menubar.ts` (menubar with hover-to-open menus, `justHovered` guard). `Chess/src/ui/uiScale.ts`, `contextMenu.css/.ts`. Narrator controls: `narratorControl.ts`.
- i18n: `Chess/src/narrator/llm.ts`, `coach.ts`. Limited UI translation found. Located only.

### chess-experience
- Same tree as `Chess`. Differences seen: `chess-experience/src/ui/perf.css`, `viewSettings.ts` identical in name. Not diffed in full. Recommend picking `Chess` as the reference.

---

## 3. Other repos

### vvd-icons (icon library, the most reusable asset for Blue Design)
- Source: `vvd-icons/src/` (`index.mjs`, `react.mjs`, `render.mjs`, `export.mjs`, `animated.mjs`, `cli.mjs`, `pack.mjs`), `python/vvd_icons`, `dist/` (not committed, build first with `node scripts/build.mjs`), `docs/MIGRATING.md`, `gallery/studio.html`.
- Variants: `outline` (default), `filled`, `duotone`, `tile`, plus circled variants `circle`, `circle-filled` for icons that list them. Corners: `sharp | rounded | plump`. Weights exist. Size: integer 8 to 4096 px (`MIN_SIZE`/`MAX_SIZE`) for PNG export.
- Naming: kebab-case, with tags and aliases (`close` aliases `x`; tags `cancel`, `dismiss`, `remove`). `dist/icons.json` maps name to `{tags, aliases, solid, circled, els}`. Example `check` tags `ok, done, valid, tick`.
- Counts: `dist/svg/outline` has 658 files. Folders per variant: `dist/svg/{outline,filled,duotone,tile,circle,circle-filled}`. Also `dist/sprite.svg`.
- Consumption (documented, four recipes in `docs/MIGRATING.md`): (1) SVG sprite with `<use href="sprite.svg#id">`, `--bare` lets page CSS set stroke and size; (2) JS markup map, `node src/cli.mjs markup map.json --format esm`; (3) React `Icon({name, size = 24, title, className})` from `react.mjs`, or `pack` into a generated `.ts`; (4) inline SVG literals in templates.
- Rule: the project must not depend on vvd-icons at build time. The generator runs in the project and its output is committed. A map file (`icons.map.json`) says which vvd-icons name each existing icon becomes. Gaps are kept as-is and listed.
- Best: a clear "copy-generate-commit" contract, a tags/aliases search, and variant x corners x weight. The React `Icon` props are the obvious API for Blue Design.
- Flaws: `dist/` must be built first; the consumer needs Node to run the generator; no npm publish (`private: true`). Consumers keep their own stroke widths, so the icon weights are not enforced across apps.

### vvd-interactive-map (icons consumer)
- `scripts/sync-icons.mjs` and `scripts/icons.map.json` generate `icons.generated.js` from vvd-icons. Handoff `handoffs/2026-12-11-1330-claude-vvd-icons.md`. Live example of recipe 2 (JS markup map).

### vvd-map (2D and 3D maps)
- Packages: `packages/core` (renderer, `Category` type), `packages/draw` (drawing tools, `DRAW_STRINGS` per language `fr|en`, `DRAW_TOOL_ORDER`), `packages/render-2d` (`createRenderer2D`, `buildBasemapStyle`, `cameraToView`/`viewToCamera`, `translateLayer`, styles incl. `vector.ts`), `packages/render-3d` (`createRenderer3D`, camera `cameraPose`/`lonLatToLocal`, controls, `layers-geo.ts`, tile manager with `TileMeta`), `packages/export`, `packages/sdk`.
- App: `apps/web/src/map/` (`MapView.tsx`, `customLayers.ts`), `apps/web/src/i18n/messages.ts` (typed `Messages` interface, `Locale = 'fr' | 'en'`).
- Best: a typed `Messages` interface per locale (compile-time check that every key exists in both languages). 2D and 3D share the same camera model (`cameraToView` / `cameraPose`), with a conversion between them. Icons in 2D from `packages/render-2d/src/icons.ts`.
- Flaws: 3D is heavier (tile manager). Not run. Map UI controls (zoom, share toast) live in `messages.ts` keys: `zoomIn`, `zoomOut`, `share`, `copyFallbackLabel`.

### vvd-lexique (term graph and node explorer)
- Web UI: `src/lexique/web/index.html` (712 lines) and `src/lexique/web/explorer.html` (249 lines). Canvas graph (`#stage` with `canvas`, drag cursor), side panel (`aside`), mobile breakpoint at 820 px (aside becomes a bottom 48vh sheet). `prefers-reduced-motion` disables animation.
- Entity colours as tokens: `--c-mine`, `--c-place`, `--c-street`, `--c-person`, `--c-org`, `--c-acronym`, `--c-term`, `--c-general`. Status colours: `--auto`, `--suggest`, `--candidate`, `--danger`. Dark theme is the default, with `data-theme` override and `prefers-color-scheme` fallback (line 14, 692 toggle).
- Best: a semantic colour map for node types, with a light and dark pair for each. Fast, no framework.
- Flaws: the light-mode token block appears twice (lines 15-18 and 21-24), so one copy is dead code. Hard-coded hex everywhere, no spacing scale. Legend/tooltips not verified.

### vvd-press-review (media monitoring, legal and licence page)
- The "licences" content is a legal page about AI and content use, not an open-source licence page. Files: `frontend/src/pages/Legal.jsx` (verdicts: `permis`, `permis_signal`, `licence`, `interdit`, `inconnu`, with tone classes `ok|warn|high|bad`), `frontend/src/legalContent.js` (`AS_OF`, `RISK_LEVELS`, `MATRIX`), `legalSafeguards.js`, `ownership.js`, `components/OwnershipGraph.jsx`, `pages/LegalPrintReport.jsx`, `pages/Sources.jsx`.
- Best: a verdict matrix with a severity order and a dated "as of" stamp (`AS_OF`). A print report view. Good for a Blue Design "status table" and dated-source pattern.
- Flaws: strings are in French and hard-coded in components, not in an i18n file. No open-source licence page exists here: if Blue Design needs one, write it new.
- Icons: `backend/app/assets/icon_*.svg` and `.png` pairs (heart, history, language, negative, neutral, new, positive, weather). Naming pattern `icon_<name>` with both formats shipped side by side.
- Notifications: `backend/app/notify.py`.

### vvd-website-analytics (GA4 charts, Python matplotlib)
- Chart kit: `chart_style.py` (themes; Lexend font from `fonts/`; `DPI = 200`; portrait variant via `GA4_PORTRAIT=1` or `--portrait`, 7.2 in width, 1440 px PNG). Palette (dark): `bg #121218`, `fg #f4f1ea`, `muted #b9b4c7`, `accent #f87171`, `positive #5eead4`, `negative #ef4444`, `daily #6e6a78`, `edge #3a3944`, `grid #ffffff`, series `#f87171 #f0abfc #fbbf24 #5eead4 #93c5fd #a1a1aa #fdba74 #fecaca`, `event #fbbf24`, `season` (violet and gold ramp).
- Output: many PNGs in `graphs/dark-mode/`, `graphs/darkmode-no-bg/` (transparent variant), `make_*.py` scripts (`make_linechart.py`, `make_barchart.py`, `make_reels_chart.py`, `make_pageviews_timeline.py`, `make_wordcloud.py`, etc.).
- Best: one palette and one font used across every chart. Transparent and portrait variants are generated from the same script. Good for Blue Design "chart images for posts".
- Flaws: static PNG, not interactive, not web components. Not usable for the live statistics pages (use assembly-point `charts.js` for those).

### assembly-point (statistics, console, status, docs)
- Chart kit: `js/charts.js`. No dependencies. `APCharts.donut(host, slices, {total, empty})` and `APCharts.line(host, series, {yFormat, xFormat, min, max, area})`. Colours come from CSS variables (`var(--c-1)`), so theme switches need no redraw. Text is set with `textContent` (labels come from the network). Hover tooltips.
- Best: small, safe (no innerHTML), theme-aware. Ideal Blue Design baseline for "charts without a library". Flaws: keyboard and screen reader access for the points not verified; no bar chart in this kit.
- Statistics styles: `css/statistics.css` with `--c-ok`, `--c-warn`, `--c-bad`, `--c-mute` per light and dark; breakpoint 720 px.
- Tables: `js/data-table.js` (355 lines). Every column header has a sort icon, a click sorts, a second click reverses, headers are draggable to reorder, keyboard-focusable, state kept per table in localStorage (`ap.table.<id>`). Blank values sink to the bottom. Matches the house rule "every table has icons and sorting". Best table component found. Flaw: 355 lines in one file (over the 400-line split guidance is not hit, but close).
- Console standard: `console-style/STANDARD.md` and `apconsole.mjs` / `.py` / `.ps1` (same API across languages: `setup(name, {version, build, logFile, rows})`, `log.info/error`, `request`, `notice`, `shutdown`). Log line format: `HH:MM:SS LEVEL tag message`, level colours (DEBUG blue, INFO green, WARN yellow, ERROR red, FATAL white on red), tag cyan and 10 characters, one-line exceptions with full trace in the file, `NO_COLOR` honoured, secrets never printed (`env: set KEY`). Best: this is the cleanest cross-app console contract in the set. Flaw: spec is a long Markdown; the code is not a library a browser app can use.
- Status page: `status/index.html`. Live health of the site and its API. Only a shell found; the rendering is in JS.
- Docs and dashboard: `css/dashboard.css` (agent colours `--a-claude`, `--a-codex`, ... with light variants).
- Design tokens (`css/shell.css`): dark is the base (`--bg #0b0c10`, `--panel #14161c`, `--accent #7CF2C4`, `--ok #5fd08a`, `--warn #ffb547`, `--bad #ff7070`, `--info #8AB8FF`), light variant set by `data-theme="light"`, with `--ok-bg` etc. at 10 to 15 % alpha for badges. Fonts: Lexend for both sans and mono (`--mono` is Lexend, which is a choice worth flagging: no real monospace).
- Shell: `js/shell.js` (164 lines). Page title rule (App name, middle dot, page name) in AGENTS.md.

### autobots (AI gateway and launcher)
- UI: `ui/app.css` (dark default, GitHub-like palette: `--bg #0d1117`, `--fg #e6edf3`, `--accent #2f81f7`, `--success`, `--danger`, `--attn`, `--shadow: 0 8px 24px #010409b3`; light via `prefers-color-scheme: light`). Mobile breakpoint 600 px (`.eng` wraps).
- Splash: `ui/lib/splash.js` plus markup in `ui/index.html`. Dismissed on `animationend`, on click, or after a hard 3 s cap. Skipped entirely under `prefers-reduced-motion`. Best: a splash with a timeout, a click-to-skip, and a reduced-motion bypass in 12 lines.
- Toasts: `ui/lib/dialog.js` (`toast`, used by `installErrorCapture(toast)`). Dialogs `dialog.lost[open]` with an animation off under reduced motion.
- Notifications (OS): `src/notify.ts` builds per-platform commands (`notifyCommand(title, body, platform)`), `toastText(alert)`. Good: pure function returns `{cmd, args, env}` and is testable.
- Seasonal icons: `scripts/make-seasonal-icons.mjs`, handoff `handoffs/done/2026-12-14-1350-claude-seasonal-icons.md`.
- Settings view: `ui/views/settings.js`. Themes (`handoffs/done/2026-11-30-new-themes.md`).

### management (apps/agent, packages/core)
- `packages/core/src/favicon.ts` (`FAVICON_PATH = "/favicon.svg"`, inline `FAVICON_SVG` 32 px), `packages/core/src/iconFiles.ts` (`APPLE_TOUCH_PATH`, `SEASONAL_DIR_PATH = "/seasonal-icons/"`, `ICON_PATHS`, `iconPng(path)` returns the PNG bytes or null). `tools/seasonal-icons/make-seasonal-icons.mjs`. Best: a single module that owns every icon path, with tests (`favicon.test.ts`, `iconFiles.test.ts`). Flaw: icon set coupled to a seasonal scheme.
- `apps/agent/src/notify.ts` (with `notify.test.ts`), same notify pattern as autobots.

---

## Requested components: where they live

| Component | Best source | Note |
|---|---|---|
| Performance window | Chess `src/ui/perfPanel.ts` + `perf.css`; Hexalt `PerformancePanel.tsx` | Chess has export trace and advisor |
| Quality / perf settings | Hexalt `play-graphics-settings.tsx`; Chess `viewSettings.ts` | Hexalt has auto + override |
| Experimental switch | Hexalt `booklet-experimental.ts`, `SimHud.tsx` | separate group, not core rules |
| Audio mixer (music, sfx) | Chess `src/scene/mixer.ts` + menubar "Mixer…" | best model; Hexalt only has a music cycle button |
| Credits page | Hexalt `src/app/credits/page.tsx`, `components/credits/` | data-driven roll |
| Licences page | vvd-press-review `Legal.jsx` | AI/content legal verdicts, not OSS licences |
| Node displays | vvd-lexique `web/index.html`, `explorer.html` | canvas graph, semantic colours |
| Charts (web) | assembly-point `js/charts.js` | donut and line, no deps |
| Charts (static PNG) | vvd-website-analytics `chart_style.py` | matplotlib, one palette |
| Tables with sort | assembly-point `js/data-table.js` | sort icons, drag, persisted |
| Maps 2D/3D | vvd-map `packages/render-2d`, `render-3d` | shared camera model, typed i18n |
| Icon pipeline | vvd-icons `src/`, `docs/MIGRATING.md` | four consumption recipes |
| Splash | autobots `ui/lib/splash.js` | 3 s cap, skip, reduced motion |
| Notifications / toasts | autobots `src/notify.ts`, `ui/lib/dialog.js`; Hexalt `new-version-toast.tsx`; Chess `advisor` tips | |
| Popups / menus | Chess `ui/menubar.ts`, `contextMenu.ts` | hover-open menus |
| Mobile | vvd-lexique 820 px sheet; autobots 600 px; Hexalt phone preview | three different breakpoints |
| Tokens | Chess `style.css` (`--u` scale); Hexalt `globals.css` (radius scale); assembly-point `shell.css` | see below |
| i18n | vvd-map `messages.ts` (typed); Hexalt `locale-provider.tsx` + `*-copy.ts` | typed messages win |

### Design tokens compared
- Colour: every app has its own palette. Assembly-point and analytics share an accent family (green `#7CF2C4` and `#5eead4`, red `#ff7070` and `#f87171`). Hexalt is paper-and-ink (`#f3ead8`). Chess is blue-signal (`#4da3ff`). Autobots is GitHub-dark (`#0d1117`).
- Radius: Hexalt derives four radii from one base (best). Chess has one `--radius: 4px`. Lexique and autobots use fixed values.
- Font: Lexend recurs (assembly-point, analytics, Hexalt UI). Chess uses Chakra Petch.
- Text scale: Chess `--u` multiplier (best for accessibility).
- Light and dark: all apps do both, with `data-theme` or `prefers-color-scheme`. Assembly-point and Chess apply the theme as data attributes on `<html>`. This is the convention to adopt.

---

## Best elements to extract into Blue Design (ranked)

1. **Audio mixer model** (Chess `mixer.ts`): per-bus gains, master, mute, narrator-mute-with-kept-level, versioned storage, tests. Ship as a model plus a slider UI.
2. **Table component** (assembly-point `data-table.js`): sort icons, reverse on second click, draggable columns, keyboard focus, persisted state. Meets the house rule directly.
3. **Charts kit** (assembly-point `charts.js`): donut and line, dependency-free, theme via CSS variables, `textContent` only.
4. **Icon library and consumption recipes** (vvd-icons): name, tags, aliases, variants, corners, sizes 8 to 4096, React `Icon` API. Blue Design should be the place these recipes live.
5. **Performance advisor** (Chess `perfAdvisor.ts`): sustained-slowness gate, rate limit, costliest first, Undo on auto-fix. Pair with the toast.
6. **Setting controls** (Hexalt `play-setting-controls.tsx`): `SettingRow`, `Segmented`, `Switch`. Map the tokens first.
7. **Quality model** (Hexalt `play-graphics-prefs.ts`): auto plus per-key overrides, each key falls back on its own.
8. **Console standard** (assembly-point `console-style/`): one log-line format across JS, Python and PowerShell; `NO_COLOR`; secrets never printed.
9. **Theme and mode split** (Chess `appTheme.ts`): theme and light, dark, system as separate axes, data attributes on `<html>`.
10. **Splash** (autobots `splash.js`): timeout, click-to-skip, reduced-motion bypass.
11. **Typed i18n** (vvd-map `messages.ts`): a `Messages` interface per locale.
12. **Semantic colour map and light/dark pairs** (vvd-lexique) and **palette** (analytics `chart_style.py`).
13. **Experimental group** (Hexalt `booklet-experimental.ts`): experimental separate from core settings.
14. **Credits roll** (Hexalt `CreditsRoll.tsx`) and **verdict matrix with an "as of" date** (press-review `Legal.jsx`).

## Variants worth offering

- **Settings page layout**: (a) single column with sections, as the Chess page would become; (b) left sidebar with groups (Appearance, Performance, Audio, Experimental, Security), as on bluelist; (c) tabs. Recommend (b) for Blue Design, with the Hexalt row component.
- **Volume control**: (a) full mixer with sliders per bus (Chess); (b) a single slider with a mute button; (c) Hexalt's cycle button (hides the value, not recommended).
- **Chart delivery**: (a) pure SVG in the browser (assembly-point); (b) static PNG from matplotlib (analytics) for posts and exports; (c) a charting library. Offer (a) for the app and (b) for social cards.
- **Icon delivery**: (a) SVG sprite with `<use>` and CSS-driven stroke; (b) JS markup map; (c) React `Icon` component; (d) PNG for favicons and app icons. Blue Design can ship all four from vvd-icons.
- **Splash**: (a) CSS-only animation with a JS timeout (autobots); (b) none, with the first paint only; (c) splash shown once per session (localStorage). Offer (a) with a reduced-motion check.
- **Table**: (a) sort on header only; (b) sort plus drag-reorder plus per-table persistence (assembly-point, recommended); (c) server-side sort for large tables.
- **Mobile breakpoint**: one shared value (Blue Design token) versus per-app values (820, 720, 600 px found). Offer one token.
- **Light and dark**: (a) `data-theme` on `<html>` (Chess, assembly-point, recommended); (b) `prefers-color-scheme` only (vvd-lexique fallback); (c) both with a third "system" option (Chess `MODES`).
