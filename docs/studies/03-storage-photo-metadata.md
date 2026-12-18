# Study 03: storage and vvd-photo-metadata, for the Blue Design

Read-only study. Sources: `C:\Users\demersa\Documents\GitHub\storage` (apps/web/src) and `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata` (src/vvd_photo/web/static). Not checked: `storage-base` and the other storage-* worktrees, `vvd-photo-metadata-refactor`. Excerpts were read with grep and head, not whole files. Line counts are from `wc -l`.

Legend: **S** = storage, **V** = vvd-photo-metadata.

---

## 1. Yellow light (night) filter

- **Where:** S `apps/web/src/lib/blueFilter.ts` (111 lines). Key `storage.blueFilter`. Overlay class `night-filter`. V: nothing equivalent found (grep for yellow, amber, blue light, night filter returned only data-viz colours). V `night.js` is unrelated: it is the "Traitement de nuit" card for AI batch jobs.
- **How it works:** `BlueFilter = { automatic, on, start "22:00", end "06:00", strength 0-100 }`. Opacity = `strength/100 * MAX_OPACITY (0.6)`. `applyBlueFilter()` runs every 30 s (`TICK_MS`) and on change. Automatic mode uses the time window, with `on` as a manual override. Stored per device. Exposed to React via `useSyncExternalStore`.
- **Best:** schedule plus manual override plus strength slider, with a hard cap at 60 % so the page stays readable. Device-local, which is right (a phone and a desktop differ).
- **Flaws:** a 30 s tick means the switch can lag by up to half a minute. Only one knob (opacity), no hue or colour-temperature control. Worth checking that the overlay ignores pointer events (not verified here).

## 2. CI live display (build incoming, ETA, when to refresh)

- **Where:** S `features/settings/CiStatus.tsx` (poll), `lib/deployProgress.ts` (ETA), `ui/LiveIsland.tsx` (pill), `lib/power.ts` (poll rates). V: `statut.js` (iframe of vvd-watcher dashboard), `sante.js` (1,079 lines, has a `setInterval` at line ~1074). V has no CI ETA.
- **How it works:** `Run.state` is `queued | running | success | failed | cancelled`. `CI_POLL_MS` is 20 s / 40 s / 60 s by power tier (`ok / low / critical`). ETA = median of the last successful `main` runs (`updatedAt - startedAt`), falling back to `TYPICAL_DEPLOY_MS`. Progress = elapsed / typical, capped at 0.95. A 1 s tick drives the bar. The live island shows the update or task title, body, and a progress bar with `role="progressbar"`.
- **Best:** ETA from real history, not a guess; power-aware polling; the bar never claims 100 % before the run ends; ARIA progressbar.
- **Flaws:** the 0.95 cap means the bar sits still on slow runs with no hint why. The progress is time-based, not step-based. Depends on `/ci/runs` data shape.

## 3. Update-available banner

- **Where:** S `lib/update.ts` (355 lines), `lib/updateBlurb.ts` (103 lines, cached AI-free summary per commit and locale), `lib/whatsNewHistory.ts`, `ui/LiveIsland.tsx`, splash. V: `build-version.js` (77 lines).
- **How it works (S):** `createUpdateNotifier` checks every `HOUR`, reads `version.json` with `no-store`. Auto-check is throttled by a `sessionStorage` key (60 s). It never reloads a tab in the middle of typing: it asks. `apply` swaps the new service worker in and reloads only the tab the person chose. Change list = commit subjects, minus `Merge/Claim/wip/chore/fixup` (`SKIP_SUBJECT`), max 5, bilingual notes.
- **How it works (V):** polls `/health` every 60 s (`POLL_MS`), builds an id `version|commit|built_at`, shows "Une nouvelle version est disponible." with a refresh button when it changes. Build line in Settings > About: version, time, relative age ("il y a 3 min").
- **Best:** S names the changes and never reloads other tabs. V is the simplest robust version, and its About line is a good trust signal.
- **Flaws:** S depends on commit subjects being descriptive (true for this project's rules). V's banner string is hardcoded French, not in the i18n table. V shows no change list.

## 4. Entity component system for data

- **Where:** no ECS in either. S: `lib/store.tsx` (`useQuery(run, deps, label)`, `useSyncStatus`, `AppProvider`), `db.worker.ts`, `dbOpen.ts` (SQLite in a worker), `features/inventory/EntityPage.tsx`, `packages/domain`. V: `entities-graph.js` (649 lines) with polymorphic `entity_links (kind,id)<->(kind,id)`, four kinds (people, places, things, entities), node positions saved to `/api/graph/positions`.
- **How it works:** S runs reactive SQL queries from a hook with dependency arrays and a label for errors. Entities are rows, not components; behaviour comes from pages. V connects any of four kinds through one link table and lets the user drag nodes; layout persists.
- **Best:** S `useQuery` pattern (typed, labelled, reactive). V polymorphic link table and saved graph layout.
- **Flaws:** S has no composition model: a new "trait" means a new column or table. V hardcodes four kinds and mixes French names into code.

## 5. History page with comparison

- **Where:** S `features/inventory/history.ts` (groups, diffs, day grouping; its test file is `history.test.ts`), `features/inventory/HistoryFeed.tsx`, `SightingHistory.tsx`, `ui/HistoryPanel.tsx`, `ui/HistoryBar.tsx`. V: `profile.js` (own edit history), `home-history.js`, `/api/history/me`.
- **How it works:** `HISTORY_GROUPS = created, edited, moved, quantity, tags, other`. `readDetail()` derives `FieldChange { field, before, after, hasAfter }` from each row. `groupByDay()` gives day buckets. `searchText()` makes rows searchable. "Comparison" = before and after per field inside each change. I did not find a version-to-version picker.
- **Best:** field-level before and after diff, grouped by kind of change and by day, searchable.
- **Flaws:** six fixed groups. No way to compare two arbitrary points in time (as far as I read). The mapping from raw type to group is hardcoded.

## 6. Themes

- **Where:** V `theme-core.js` (469 lines), `themes/default.css` (308), `themes/_kit.css` (366), `themes/dark-kit.css` (465), `themes/_pills.css`, `themes/theme-picker.css`, `theme-sounds.js` (599), `forced-dark.js` (168). S `lib/theme.ts` (174), `themes.css` (260), `ui/ThemeChoice.tsx`.
- **How it works (V):** two independent axes. Style: `default, aero, win11, win98, macos, ios26, material`. Mode: `light, dark, auto` (auto follows the OS live). Persisted as `vvd-theme` and `vvd-mode`. `<html>` gets `data-theme` (style, or light/dark for default) and `data-mode` (resolved). Dark rules are keyed `:root[data-theme="X"][data-mode="dark"]`. Header menu, Settings > Appearance and onboarding share one picker with swatches. `theme-sounds.js` swaps UI sounds for an OS-like lookalike per theme.
- **How it works (S):** `Theme = system | light | dark | adaptive` times `AppStyle = classic | material | liquid | fluent | retro | special-ops`. Sets `data-style` and `data-theme` on `<html>`. `BAR_COLORS` keeps the browser theme-color meta in step with the tokens (a comment says `--bg` must match it).
- **Best:** V's two-axis model with a single shared picker is the best theme system of the two. S's style packs are a good second idea (material radius 16/28, fluent radius 4/8 with Segoe UI, retro, special-ops).
- **Flaws:** V overloads `data-theme` (style in one case, light/dark in another), which is confusing for CSS authors. V's theme set is large (about 3,000 lines of CSS). Imitating OS sounds per theme may be a poor fit for a brand.

## 7. Light and dark (adaptive)

- **Where:** S `lib/adaptiveTheme.ts` (135 lines, has tests), `ui/ThemeChoice.tsx`. V `forced-dark.js` (168 lines) for detection of Dark Reader and forced colours.
- **How it works (S):** `resolveAdaptive({now, place, lux})`. Lux <= 30 gives dark; lux >= 200 gives light. Between them the time decides: solar sunrise and sunset at the saved place (standard -0.833 degree solar altitude), or fixed hours 07:00-19:00 without a place. Place and lux are device-local.
- **How it works (V):** `forced-dark.js` detects extensions and CSS filters that repaint the page, and the theme picker warns that previews may not show the chosen colours.
- **Best:** S's three-signal adaptive mode (ambient light, place, time) is the most thoughtful choice in either repo. V's detection of external repaints is a real edge-case fix.
- **Flaws:** ambient light sensors are rare, so the lux path rarely runs. Requires a location permission for the solar path. V's detection cannot see Chrome's auto dark mode (the file says so).

## 8. AI assistant UI with voice chat and style customization

- **Where:** V `orville.js` (badge, notifications), `orville-ui.js` (scoped tokens `--ow-*` under `#tab-home.ow`, copy and retry actions), `orville-voice.js` (337 lines), `orville-voice-worker.js` (on-device voice), `orville-mic.js`, `orville-composer.js`, `orville-consent.js`, `orville-disclaimer.js`, `orville-usage.js`, `orville-votes.js`, `orville-live.js`, `orville-pet.js`. S `features/search/VoiceSheet.tsx`, `lib/voice/{input,output,turn,scribe,types}.ts`, `features/search/voiceSession.ts`, `lib/assistantSession.ts`, `features/search/create/BoxAssistant.tsx`, `features/search/AskDock.tsx`.
- **How it works (V):** voice is generated in a worker on the person's computer. `orville-voice.js` shows the load percentage while the voice model loads ("Chargement de la voix 40 %"), plays PCM through Web Audio, keeps one volume and lowers it when someone talks over the assistant. "Listen" is a toggle whose pressed state shows the status. Consent and disclaimer come before use. Usage (budget) is visible.
- **How it works (S):** a voice pipeline (input, turn, output, scribe) behind experiment flags `ai-voice` and `voice-chat`, checked against `/storage/api/voice/status`. Session state is kept in `sessionStorage` in a versioned envelope `{ v: 1, at, state }` with expiry logic (tests exist).
- **Style customization:** I found no persona or voice-style picker in either repo. V has volume only.
- **Best:** V's loading progress for the voice model, consent before use, and the on-device worker. S's versioned session store and feature-flag gating.
- **Flaws:** V's files are ES5 on purpose (minifier constraint), which makes them hard to read. S's voice path is split across six files; the flow is hard to follow.

## 9. Developer console output and ASCII art banner

- **Where:** V `app.js` lines ~19-40: `printConsoleRabbitBanner()` (rabbit ASCII, "PHOTOTHEQUE" in orange) and `printConsoleReadyCarrot()` (carrot in green/orange), both in `try/catch` with the comment "a console banner must never be why the app fails to run". S: none found; `lib/crash.ts` and `lib/perf.ts` exist for diagnostics.
- **How it works:** styled `console.log("%c ...", MONO)` lines, printed once per load.
- **Best:** the `try/catch` rule and the one-shot print. The carrot "ready" banner is a clear signal that the app booted.
- **Flaws:** product name hardcoded in French. Decoration in the console is optional: keep it behind a flag or make it short.

## 10. User profile

- **Where:** S `features/profile/ProfilePage.tsx`, `Hero.tsx`, `hero.css`, `greeting.ts` (time-of-day greeting, tested), `statsView.ts`, `SyncFailedNotice.tsx`, `lib/avatar.ts`, `ui/people.tsx`. V `profile.js` (452 lines, `/api/profile/*`).
- **How it works:** V profile = "who this device is, what it may do, its own edit history, measured request throughput, paid-AI budget". S profile = hero with greeting and stats, sync-failure notice.
- **Best:** V's device-centric view is transparent (permissions, history, budget in one place). S's greeting and stats hero is warm and short.
- **Flaws:** V mixes operations metrics (req/s) into a user-facing page. S's hero depends on a stats payload that may be empty for new users.

## 11. Mobile UI and navigation

- **Where:** S `ui/navigation.tsx` (PageTitle, Breadcrumb, CollapsibleSection, SectionGroup, Link), `ui/RouteCrumbs.tsx`, `ui/RailResizer.tsx`, `lib/navHistory.ts`, `lib/backStack.ts`, `lib/navigateTransition.ts`, `ui/overlays.tsx` (`useBackToClose`, `Sheet`), `features/inventory/ViewTabs.tsx`. V: `style.css` (media queries at 1280, 1100, 720, 640, 600, 400 px, plus `hover: none`), `home-tiles.js`, `home-stage.js`.
- **How it works (S):** breakpoints at 420, 480, 640, 767, 1023.98 and 1024 px. Hover-only styles gated by `(hover: hover) and (pointer: fine)`. `useBackToClose` makes the Android back button close a sheet instead of leaving the app. Breadcrumbs show the place trail; `PageTitle` avoids repeating the title.
- **How it works (V):** left rail on desktop; photo tiles grouped by workflow step, most used first.
- **Best:** S `useBackToClose` (the single most useful mobile detail in either repo) and gated hover styles. V's workflow-step tiles.
- **Flaws:** V has about ten breakpoints, which is hard to maintain. S's `RouteCrumbs` and `Breadcrumb` both exist: check for duplication.

## 12. Light and dark mode switching

See section 6 (V two-axis model) and section 7 (S adaptive mode). Both use `color-scheme` and token overrides, not duplicate stylesheets. V's `dark-kit.css` (465 lines) is a parallel dark kit, which is heavy.

## 13. Internationalization

- **Where:** S `i18n/index.ts`, `i18n/en.ts`, `i18n/fr-CA.ts`, `i18n/common.ts`, `i18n/define.ts`, `i18n/i18n.test.ts`, `lib/languages.ts`. V `i18n.js` (STRINGS tables, `data-i18n`, `data-i18n-attr`), `i18n-runtime.js` (1,659 lines).
- **How it works (S):** typed keys (`TranslationKey`), so a missing translation fails the build. `defineMessages(en, frCA)` forces both bundles to share keys. A parity test checks placeholders match. `detectLocale` reads `navigator.languages` (`fr*` gives fr-CA). The choice is saved locally and sent to the server (`DIRTY_KEY` until it lands).
- **How it works (V):** static text via `data-i18n`; dynamic text via `t()`. `i18n-runtime.js` is a runtime fallback that translates baked-in French to English, which shows how much French was hardcoded.
- **Best:** S's typed keys plus parity test. This is the right model for Blue Design.
- **Flaws:** V's runtime translator is a sign of debt; avoid it. S's `DIRTY_KEY` sync adds state to reason about.

## 14. Node workflow editor (autosubs)

- **Where:** V `autosubs-studio.js` (3,615 lines, workflow studio), `autosubs-editor.js` (1,446 lines, review step), `autosubs-panels.js`, `autosubs-corrector` (separate repo, not read). S: none.
- **How it works:** the editor is a full-page review for one node of a Studio run: video with draggable subtitles, a frame-by-frame timeline with handles, a transcript that follows playback word by word, a style panel. Changes save into the node's settings and the workflow re-runs; upstream steps are cached, so the transcription step is not repeated.
- **Best:** caching upstream steps on re-run. Review as a separate full-page step.
- **Flaws:** the studio file is very large. I read only the editor header, so the node-canvas details are unverified.

## 15. 2D and 3D maps

- **Where:** V `places-map.js` (Leaflet: `L.map`, `L.tileLayer`, `L.heatLayer`; heatmap plus nested OSM and manual polygons; URL state `?z&lat&lng&mode&place&image`), `home-map.js`, `events-calendar.js`. S `features/search/SpaceGraph3D.tsx` (hand-rolled 3D projection `project`, `frameOf`, `dragYaw`, `newcomers` for animate-in), `readMapView` / `writeMapView` (saved yaw and shown items per place), `features/scan/viewerScene.ts`, `model.ts`, `GuideView.tsx` (three.js for scans), `ui/MapView.tsx`.
- **How it works:** V puts the map state in the URL so a link restores the view (matches the AGENTS rule). S saves the 3D view per place and animates new items in. S's graph is hand-rolled, with no 3D library; three.js is used only for scan models.
- **Best:** V's URL-state map and layers-by-containment idea. S's per-place saved view.
- **Flaws:** hand-rolled projection in S is less accurate than a library. V's map has many modes (browse, edit, heat) in one page.

## 16. Tables

- **Where:** S `ui/table.tsx` (`SortHeader`, `ColumnMenu`, `RowTitle`, `useConfigurableColumns`), `lib/tableColumns.ts` (+ test). V: not examined.
- **How it works:** `SortHeader` renders `th` with `aria-sort` and a `button.th-sort` for keyboard focus. The chevron rotates for direction. Columns can be shown or hidden through `ColumnMenu`; the choice is stored per table id.
- **Best:** keyboard-focusable headers with `aria-sort`, and per-table column config. Matches the AGENTS rule for sortable tables.
- **Flaws:** `SortHeader` renders the sort mark only when the column is active (`{active && ...}`). Inactive columns show no neutral arrow, which breaks the rule "give each sortable column a sort icon (up, down, neutral)". Fix this when extracting.

## 17. Settings

- **Where:** S `features/settings/SettingsPage.tsx`, `index.tsx`, `About.tsx`, `CiStatus.tsx`, `ServicesStatus.tsx`, `PolycamStatus.tsx`, `Sheets.tsx`, `Spending.tsx`, `DreamSettings.tsx`, `ExperimentDemo.tsx`, `messages.ts`. V: Settings > About (build), Settings > Appearance (`theme-core.js`), Settings > Traitement de nuit (`night.js`).
- **Best:** settings that show live state (CI, services, build) beside the controls. Keep About as a short build card.
- **Flaws:** S's settings page mixes monitoring with preferences. Split status from settings.

## 18. Popups and overlays

- **Where:** S `ui/overlays.tsx` (`Sheet`, `ConfirmSheet` with `danger`, `ContextMenu`, `MenuProvider`, `useContextMenu`, `useBackToClose`), `ui/spotlight.tsx`, `ui/GlobalContextMenu.tsx`, `ui/entityMenu.ts`, `ui/globalMenu.tsx`. V: popovers in `style.css` (theme menu).
- **Best:** one `Sheet` for every panel, one `ConfirmSheet` with a `danger` flag, one context-menu provider. This is a small, complete set.
- **Flaws:** `ConfirmSheet` has no typed confirmation for permanent deletion (the project rules ask for a confirmation that says what cannot be undone).

## 19. Design tokens (colours, radii, fonts, spacing)

- **Where:** S `apps/web/src/styles.css` (`:root` tokens, lines 7-65), `themes.css`. V `themes/default.css` (lines 30-56 aliases, base palette), `themes/_kit.css`.
- **S tokens:** `--bg, --bg-subtle, --surface, --hover, --text, --border, --border-strong, --accent, --accent-hover, --accent-soft, --on-accent, --success/--warning/--danger/--info/--brand` (each with `-soft`), `--scrim`, glass: `--glass, --glass-border, --glass-control, --glass-blur: blur(18px) saturate(1.4)`, type scale: `--text-display 600 28/34`, `--text-title 600 22/28`, `--text-section 600 15/20`, `--text-body 400 15/22`, `--text-item`, `--text-meta 13/18`, `--text-label`, `--text-nav 11/14`, `--text-code`. Fonts: `--font` Inter Variable, `--mono` Atkinson Hyperlegible Mono. Radius: `--radius 8px`, `--radius-lg 14px`. I did not find a spacing scale.
- **V tokens:** warm paper palette: `--bg-base #f6f1e6`, `--bg-surface #efe7d7`, `--bg-card #fbf8f1`, `--bg-elevated #fffdf8`, `--bg-inset #ece2cd`, `--border-subtle #ddd0b2`, `--border-strong #c7b790`, `--border-focus #b3562b`, plus `--text-main`, `--text-muted`, `--accent-primary`, `--text-on-accent`, `--font-sans`. About 30 alias lines map old names (`--muted`, `--surface`, `--accent`) to the new ones.
- **Best:** S's typed text-scale tokens (a whole type style in one token) and glass tokens. V's warm palette and named focus colour.
- **Flaws:** S lacks a spacing scale. V's alias layer is debt: remove it when extracting.

## 20. Splash screens

- **Where:** S `lib/splash.ts` (`holdsSplashForCamera`, `paintSplashStatus`, `paintSplashBuild`, `wireSplashStatus`, `dismissSplash`, tests in `splash.test.ts`), `lib/update.ts` (the splash must not repeat changes just shown). V `boot-loader.js` (shown over a blurred skeleton after `SHOW_AFTER_MS`, removed by `html.app-ready`).
- **How it works (V):** lists each real request with live timers (page, scripts, each API call). Appears only after a delay, so fast loads never flash it. (S lists the build change once, then not again.)
- **Best:** V's honest loader: every line is a measured request. Delay before showing. S's "do not repeat" rule for changes.
- **Flaws:** a loader that lists requests can feel technical; keep it hidden unless the load is slow.

## 21. Notifications

- **Where:** S `lib/notify.ts` (one API: web Notification, badging, live-activity bridge, kinds `update | task | review`, inbox with `seen`), `ui/Notifications.tsx` (`NotificationList` with `fresh` set and `onReview`), `ui/LiveIsland.tsx`. V `orville.js` (browser notification for each new notice if allowed in Profile).
- **Best:** one `notify()` with a kind, an inbox with seen state, and a fresh set for "new since you looked". Permission requested only when needed.
- **Flaws:** native live-activity bridge is extra code that only matters on iOS. Trim it for Blue Design.

## 22. Pages seen in the request list (404, status, roadmap, Google sign-in)

- **404:** V `not-found.css` (standalone page, theme tokens, body hidden until `nf-pending` clears, centred card, 440 px). Content was not read. S: `EmptyState` with `*.notFound` keys (`EntityPage.tsx`, `ScanPage.tsx`).
- **Status:** V `statut.js` (iframe of vvd-watcher live dashboard) and `sante.js` (health). S `features/settings/status.tsx`, `ServicesStatus.tsx`.
- **Roadmap / Google sign-in / security page:** not in these repos as far as I searched (not checked in depth).

---

## Best elements to extract into Blue Design (ranked)

1. **Two-axis theme model with one shared picker** (V `theme-core.js`, `themes/`), plus **adaptive mode** (S `adaptiveTheme.ts`) as a third option. Highest value.
2. **Typed i18n with a parity test** (S `i18n/define.ts`, `i18n.test.ts`). Rule: no hardcoded UI strings.
3. **Design token set**: S text-scale tokens and glass tokens, V named palette and focus colour. Drop V's alias layer.
4. **Update banner with a per-tab reload and a change list** (S `update.ts`), with the simpler "build line in About" from V `build-version.js`.
5. **CI live pill with ETA and capped progress bar** (S `LiveIsland.tsx`, `deployProgress.ts`, power-aware polling).
6. **Overlay set**: `Sheet`, `ConfirmSheet` (with danger), context menu, and `useBackToClose` (S `overlays.tsx`).
7. **Table headers** (S `SortHeader`, `useConfigurableColumns`), after fixing the missing neutral arrow.
8. **Yellow light filter** (S `blueFilter.ts`): schedule, override, capped strength.
9. **History diff** (S `history.ts`): before and after per field, grouped by day.
10. **Honest boot loader** (V `boot-loader.js`) and **404 page** (V `not-found.css`).
11. **Forced-colour detection** (V `forced-dark.js`).
12. **Notification inbox with seen and fresh state** (S `notify.ts`).
13. **URL-state map** (V `places-map.js`).
14. **Console banner** (V `app.js`), optional.

## Variants worth offering

- Yellow filter: presets (Off, Evening, Night) on top of the slider; schedule off by default.
- Theme: style packs as separate axis (classic, material, liquid, fluent, retro); keep OS sounds out of the core.
- Adaptive: time only, or time plus place, or all three signals.
- CI progress bar: determinate (ETA), indeterminate (unknown), and step-based (if the API gives steps).
- Update banner: inline strip, or live pill as in S's `LiveIsland`.
- Splash: minimal spinner, or the request-list loader (V), shown only after a delay.
- Sort icons: always visible (required by AGENTS rule), or visible on hover only (not allowed by the rule; offer as a dense-table variant with keyboard focus still showing the arrow).
- 404: plain, or with search and suggested pages (the user's request).
- Console banner: off, short ("ready" line only), or full art.
