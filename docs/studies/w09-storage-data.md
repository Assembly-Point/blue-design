# W09 study: storage app (data, history, CI, update, blue filter)

Source: `C:\Users\demersa\Documents\GitHub\storage` (read-only). Only features seen in files are listed. Line numbers are approximate.

## 1) Inventory

| Feature | File | Key names |
|---|---|---|
| Entity component system (data model) | `packages/domain/src/schema.ts` | `MIGRATIONS`, `entity` table, one `c_*` table per ECS component (e.g. `c_identity`), `*_source` and `confirmed_at` provenance columns |
| Undo / Redo / Back / Forward bar | `apps/web/src/ui/HistoryBar.tsx`, `HistoryBar.css` | `HistoryBar`, `nextUndo`, `nextRedo`, `undoLast`, `redoLast`, `goBack`, `goForward`, `navSnapshot`, `data-testid` `undo`/`redo`/`nav-back`/`nav-forward`/`history-toggle` |
| Journal (change log for undo) | `apps/web/src/lib/journal.ts` | `journalVersion`, `subscribeJournal`, `journalLists`, `JournalEntry` (`text`, `before`, `after`, `id`) |
| History panel with before/after comparison (desktop) | `apps/web/src/ui/HistoryPanel.tsx` | `HistoryPanel`, `HistorySide`, `<dl>` with `journal.before` / `journal.after`, `useBackToClose` |
| CI status (profile) | `apps/web/src/features/settings/CiStatus.tsx`, `CiStatus.css`-classes in `styles.css` | `CiStatus`, `Answer` (`ok` / `unavailable` with `needs_token` or `failed`), `Run`, `ci-latest`, `ci-runs`, `.cidot[data-state]` |
| CI server route and cache | `apps/api/src/routes/ci.ts`, `apps/api/src/ci.ts` | `ciRoutes`, `GET /ci/runs`, `cachedCiAnswer`, `CI_CACHE_MS = 15_000`, `summarizeRuns`, Worker secret `GITHUB_TOKEN` |
| CI polling rate | `apps/web/src/lib/power.ts` | `ciPollMs(tier)`, `usePower()` |
| Update notifier | `apps/web/src/lib/update.ts` | `createUpdateNotifier`, `startUpdateNotifier`, `useUpdate`, `checkForUpdate`, `whatsNew`, `takeWhatsNewOnOpen`, `fetchLatestBuild` (reads `version.json`, `cache: "no-store"`), `BuildInfo`, `UpdateInfo` |
| Update banner copy | `apps/web/src/lib/updateBlurb.ts`, `apps/web/src/main.tsx` (~l.114-502) | `useUpdateBlurb`, `update.info`, `update-new`, `update.whatsNew`, `update.whatsNewPending`, `update.whatsNewFallback` |
| Blue light filter (yellow layer) | `apps/web/src/lib/blueFilter.ts` | `BlueFilter` (`automatic`, `on`, `start`, `end`, `strength`), `DEFAULT_FILTER`, `MAX_OPACITY = 0.6`, `isFilterTime`, `filterOpacity`, `applyBlueFilter`, `setBlueFilter`, `startBlueFilter`, `useBlueFilter`, `TICK_MS = 30_000`, key `storage.blueFilter` |
| Blue filter overlay CSS | `apps/web/src/styles.css` (line ~124) | `.night-filter`: fixed, full viewport, `z-index: 999`, `background: #ff9d4d`, `mix-blend-mode: multiply`, `transition: opacity 0.6s ease` |
| Blue filter settings | `apps/web/src/features/settings/SettingsPage.tsx` (~l.156-190) | `BlueFilterSettings`, `SettingRow spot="blue-filter"`, `Switch`, `input[type=time]` (`.filter-time`), range slider (`.filter-value`) |
| Unrelated name clash | `apps/web/src/lib/warmth.ts` | "warmer / colder" for Find nearby, not the screen filter |

## 2) How the best ones work, and why they are good

- **Blue filter**: pure functions (`filterOpacity(now, filter)`) decide the opacity; one DOM layer is created on demand and only its `style.opacity` changes. Automatic mode uses a window that may wrap midnight. Storage is device-local and validated on read. Tests exist (`blueFilter.test.ts`). Good: never a full orange wash (cap 0.6), and the layer uses `pointer-events: none`.
- **Undo / Redo + history panel**: one journal feeds both the buttons and the panel, so the panel can never disagree with what Ctrl+Z does. Each entry carries `before` and `after`, shown as a `<dl>`. Keys skip text fields. The panel closes on Escape, outside click or the toggle again. Buttons keep their place when disabled (faint ghost), so nothing shifts.
- **CI status**: server keeps one GitHub answer for 15 s (`CI_CACHE_MS`) shared by all callers; the browser only calls `/ci/runs`. Polling runs only while the latest run is `queued` or `running`, at a rate set by the power tier. The token never reaches the browser. `unavailable` reasons (`needs_token`, `failed`) get their own notice.
- **Update notifier**: never reloads under the person's hands. A waiting version is shown, "Later" re-shows it, and a silent swap only happens on a page that was just refreshed. "What's new" is filtered against notes already seen (`SEEN_NOTES_KEY`) and capped by `MAX_CHANGES`. Each tab reloads only when told.

## 3) Flaws and what to avoid

- **No ETA** anywhere in web or api (grep of `ETA|estimat` found none). "Build coming, ETA" is not implemented; the CI view only shows state and relative time.
- **CI refresh is manual** when nothing is running: the Refresh button is the only trigger after the latest run finishes. Polling stops as soon as the state is not `queued`/`running`.
- **Blue filter timer never stops**: `startBlueFilter` calls `setInterval` once and never clears it (acceptable for a singleton, but it runs forever).
- **Blue filter colour is hard-coded** (`#ff9d4d` in CSS), not a token, so it does not follow the theme.
- **Time inputs drop partial values silently** (`time()` ignores invalid input and the field "keeps showing the last good one"). Good for safety, but there is no visible error.
- **History panel is desktop-only** (`Desktop only` comment). Mobile users get only the buttons, not the comparison.
- **HistoryBar.tsx**: the JSX wrapper around the groups was not visible in the excerpt read; verify before porting.
- **Journal `before`/`after` appear only when both exist**: entries without them show no comparison.
- **ECS shape is SQL-first**: component tables are defined in `schema.ts` (single source, `npm run db:gen`); no runtime component registry was seen in the files read.

## 4) Design tokens seen

- Radius: `--radius: 8px`, `--radius-lg: 14px`, pill `999px` on history actions.
- Spacing: `--s1`, `--s2`, `--s3`, `--s4`, `--s6`.
- Control sizes: `--control`; buttons `min-height: 56px` for `.btn-lg`; history buttons 36 px min width on desktop, 32 px on mobile.
- Colours: `--success`, `--danger`, `--warning`, `--accent`, `--accent-soft`, `--hover`, `--bg-subtle`, `--surface`, `--border`, `--border-strong`, `--text-2`, `--text-3`. Hard-coded: `#ff9d4d` (filter).
- Type: `--text-body`, `--text-meta`, `--text-item`, `--text-code`, `--mono`, `--font`; history label 14 px, weight 500.
- Motion: `--ease`, `pulse 1s infinite` on running dot; filter fade `0.6s ease`.

## 5) Port to React: components, props, state

- `<HistoryBar />`: no props. Reads `navSnapshot`, `journalVersion` via `useSyncExternalStore`; global Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y. Local state: `panelOpen`.
- `<HistoryPanel id toggleSelector onClose />`: reads `journalLists()`; closes on Escape and outside `pointerdown`.
- `<JournalDiff before after />`: renders `<dl>`; hide when either side is empty.
- `<CiStatus />`: state `answer`, `busy`, `failed`; `useOnline()`, `usePower()`; poll timer only when `latest.state` is `queued`/`running`. Props could be `repo` and `pollMs`.
- `<CiDot state />`: `data-state` for success, failed, queued, running.
- `<UpdateBanner info onReload onLater />` from `useUpdate()` (`info`, `apply`, `later`, `check`). State: waiting, "Later" timestamp.
- `<BlueFilterLayer />` mounted once; `useBlueFilter()` and a 30 s tick (`applyBlueFilter`). Store with `useSyncExternalStore`.
- `<BlueFilterSettings />`: props none; reads `useBlueFilter()`, writes `setBlueFilter({...filter, ...patch})`.

## 6) Variants worth offering

1. **Dot-timeline CI**: one row of dots per recent run instead of the list (`ci-runs`), no button.
2. **ETA CI line**: add a "build coming in ~N min" estimate from the average of recent successful runs, marked as an estimate (none exists today).
3. **Warm tint as tokens**: filter colour and max opacity driven by theme tokens, with a dark-mode variant.
4. **Inline before/after history**: show comparison in a bottom sheet on mobile (desktop panel only today).
5. **Sunset-linked filter**: automatic times from sunset instead of fixed `22:00`/`06:00`.
