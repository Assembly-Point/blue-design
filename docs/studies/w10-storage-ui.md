# W10 study: storage app UI (mobile, tables, notifications, profile, theme, offline, popups)

Read-only study. Source: `C:\Users\demersa\Documents\GitHub\storage\apps\web\src` (vite + React). Only excerpts read.
`C:\Users\demersa\Documents\GitHub\storage-base` does not exist (Glob returned nothing), so it was not studied.

## 1) Inventory

| Feature | File | Key names |
|---|---|---|
| Sheet (bottom sheet on phone, centred dialog on desktop) | `ui/overlays.tsx` L35-74 | `Sheet`, `ConfirmSheet`, `useBackToClose` |
| Context and dropdown menus (roving focus, submenus) | `ui/overlays.tsx` L155-290 | `MenuPanel`, `ContextMenu`, `useContextMenu`, `MenuProvider` |
| Sheet CSS | `styles.css` L1311-1329 | `dialog.sheet`, `.sheet-head`, `.sheet-title`, `.scrim` |
| Sortable table header | `ui/table.tsx` L7-34 | `SortHeader` (`aria-sort`, `th-sort` button) |
| Resizable and hideable columns | `ui/table.tsx` L47, L206; `lib/tableColumns.ts` | `ColumnMenu`, `useConfigurableColumns`, `useTableColumns`, `clampColumn` |
| Row title with icon | `ui/table.tsx` L37 | `RowTitle` (tone: ai, paint, power, time, service) |
| Phone tab row for stats/inventory views | `features/inventory/ViewTabs.css` L5-6 | `.view-tabs .wrap-segments` (nowrap, overflow-x auto at max-width 767px) |
| Notification inbox | `ui/Notifications.tsx` L11-50 | `NotificationList` (`entries`, `fresh`, `onReview`) |
| Notification store | `lib/notify.ts` L15-500 | `InboxEntry`, `NoticeKind` (update, task, review), `mergeInbox`, `createNotifyApi`, `useInbox`, `useUnseenInbox`, `useNotifyPermission`, `createLiveActivityBridge` |
| Status pill with "!" count | `ui/SystemStatus.tsx` L70-117 | `SystemStatus`, `RaiseLimit`, `snapshot()` |
| Theme choice | `ui/ThemeChoice.tsx` L8-50 | `SchemeChoice` (system, light, dark, adaptive), `StyleChoice` (6 styles), `adaptiveHint` |
| Theme store | `lib/theme.ts` L1-90+ | `Theme`, `STYLES`, `setTheme`, `setStyle`, `useTheme`, `useStyle`, `effectiveScheme`, keys `storage.theme`, `storage.theme.resolved`, `storage.style` |
| Adaptive light/dark | `lib/adaptiveTheme` (imported) | `readPlace`, `requestPlace`, `resolveAdaptive`, `startAmbientLight` |
| Online state | `lib/store.tsx` L584 | `useOnline` (useSyncExternalStore on navigator.onLine) |
| Offline messages per action | `features/inventory/EntityPage.tsx` L394, L437-443; `features/print/PrintPage.tsx` L224-255 | `photo.offline`, `entity.printOffline`, reason `"offline"` |
| Pending-sync history rows | `features/inventory/HistoryFeed.tsx` L199, L223 | `row.seq < 0`, `history.pending` ("waiting to sync") |
| Print queue | `features/print/PrintPage.tsx` L23-30, L362-369, L514-530 | filters `all, todo, queued, printed, failed`; `STATUS_RANK` |
| Profile page | `features/profile/ProfilePage.tsx` L9-17; nav entry `features/profile/index.tsx` L5-8 | `ProfilePage`, nav `/profile`, order 50 |
| Rail (desktop) | `main.tsx` L700-704 | `rail-brand`, `rail-sync` (`PrintQueueBadge`, `BatteryPill`, `SyncPill`) |
| Rail resizer | `ui/RailResizer.tsx` L80 | `rail-resizer` |
| Ask dock (chat-like panel) | `features/search/AskDock.tsx` L338-344 | `dock-panel`, `role="log" aria-live="polite"` |
| Context menu for whole app | `ui/GlobalContextMenu.tsx` | (file found, not read) |
| Toast and inline notice | `ui/feedback.tsx` L114 | `Notice` (tone info, error, warn); `useToast` re-exported from `ui/components` (not read) |

## 2) How the best ones work

- **Sheet (`ui/overlays.tsx` L36-74).** Native `<dialog>` with `showModal()`. Esc goes to `onCancel` and is prevented, then `onClose`. A backdrop click closes it when `event.target` is the dialog. On open it focuses the first empty text field, unless the user is already typing. On close it returns focus to the opener. Good: focus handling is complete and Back-button aware through `useBackToClose`.
- **Back button closes popups (`overlays.tsx` L20-32).** `useBackToClose` owns one history step while a popup is mounted, so Android Back closes the popup instead of leaving the app. Keep this.
- **Adaptive theme (`lib/theme.ts` L57-63, L76-83).** `effectiveScheme()` gives the scheme on screen. `syncBar()` sets `meta[name="theme-color"]` per style and scheme, so the browser bar matches the chosen style. `RESOLVED_KEY` caches the last adaptive pick for a first paint without a flash. A `TICK_MS = 60_000` timer runs.
- **Status sheet (`ui/SystemStatus.tsx` L104-117).** Polls only while online (`statusPollMs(power.tier)`, so polling slows on battery). Offline shows one `Notice` instead of stale data. Each limit meter warns at 80 percent (`meterWarn`).
- **Sortable header (`ui/table.tsx` L27).** `aria-sort` is set from state (ascending, descending, none), and the header is a real `<button>`, so keyboard works. Used across lists.
- **Error copy by cause (`EntityPage.tsx` L394, L437-443).** Failure reason decides the message (`daily_limit`, `offline`, `failed`), and only the failed case gets `logged: true`. Offline is named separately from a failure.
- **Phone tab row (`ViewTabs.css`).** On phones the segmented row becomes one horizontal scroll with `scroll-padding-inline`, so it does not wrap.

## 3) Flaws and what to avoid

- **Sort icon missing when idle.** `SortHeader` only renders the chevron when `active` (`table.tsx` L30). Project rule says every sortable header needs a neutral up/down icon. Do not copy this.
- **Notifications have no unread count in the list.** `NotificationList` shows a "fresh" badge per item, but the "!" count lives in the status pill, so the inbox is reached through the status sheet (`Notifications.tsx` L8-9). Discovery is indirect.
- **Offline gives no queue.** Offline handling is a message per action (`photo.offline`, `entity.printOffline`). Found no local write queue; `history.pending` rows (`seq < 0`) show that some writes wait to sync, but the mechanism was not read in these files. Do not promise full offline editing from this code.
- **Status sheet hides everything offline.** `SystemStatus` returns only a `Notice` when offline (L117), so the user cannot see last known state.
- **Theme choice is per device.** Keys are in `localStorage` (`storage.theme`, `storage.style`), so a user's choice does not follow them across devices. Intended per the comment, but a trap for a shared account.
- **Adaptive depends on location.** Adaptive quietly degrades; the only signal is `adaptiveHint` text (`ThemeChoice.tsx` L29-31).
- **Dialog sheet and CSS.** `dialog.sheet` in `styles.css` L1311-1316 uses inline gradient background and `max-height: 88dvh`. The sticky primary button (L1325) needs a shadow hack to sit over content. Fragile.
- **Style variants are CSS overrides.** `themes.css` L112 uses a long `:is(...)` selector list per style to restyle dialogs and menus. Adding a style means editing the list.

## 4) Design tokens seen

From `themes.css` (values in light mode, classic set unless noted):
- Radius: `--radius: 16px; --radius-lg: 28px` (material), `16px / 24px` (liquid).
- Colours, material light: `--bg #fef7ff`, `--surface #ffffff`, `--text #1d1b20`, `--text-2 #49454f`, `--border #cac4d0`, `--accent #6750a4`, `--accent-soft #eaddff`, `--success #146c2e`, `--warning #7d5700`, `--danger #b3261e`, `--scrim rgba(29,27,32,0.4)`.
- Colours, material dark: `--bg #141218`, `--surface #211f26`, `--accent #d0bcff`, `--on-accent #381e72`.
- Colours, liquid light: `--accent #007aff`, `--brand #ff7a1a`, `--glass rgba(255,255,255,0.55)`, `--glass-blur: blur(24px) saturate(1.6)`, backdrop radial gradients over `#eef1f7`.
- Colours, liquid dark: `--bg #0b0c12`, `--accent #0a84ff`, `--brand #ff9f0a`.
- Shadows: `--shadow-pop` (material 4px 14px; liquid 12px 32px with inset highlight).
- Spacing tokens used: `--s2`, `--s3`, `--s4`. Icon size: `--icon-lg`. Easing: `--ease`. Type: `--text-section`.
- Six styles: classic, material, liquid, fluent, retro, special-ops (`lib/theme.ts` L17). Browser-bar colours in `lib/theme.ts` L21-28.
- Not verified: font families (no `@font-face` seen in the `themes*.css` grep output).

## 5) Port to React notes

- `Sheet({ title, icon?, onClose, children })`: wraps `<dialog>`; needs `useBackToClose` (history step) and focus restore. State: none beyond open.
- `ConfirmSheet({ title, body?, confirmLabel, danger?, onConfirm, onClose })`.
- `SortHeader({ label, active, dir: 1 | -1, onSort, align?, className?, thProps? })`. Add an idle neutral icon when `!active`. State: sort column and direction, owned by the table.
- `useConfigurableColumns(tableId, columns)` returns `th(id)` for resizable headers. Persist per `tableId`.
- `NotificationList({ entries: InboxEntry[], fresh: Set<string>, onReview })`. Store: `useInbox()`, `useUnseenInbox()`, `getNotify().clearInbox()`.
- `SchemeChoice()` and `StyleChoice()`: `useTheme()`, `useStyle()`, `setTheme`, `setStyle`. Store with a tiny external store (`useSyncExternalStore`), keys as above.
- `useOnline()`: `useSyncExternalStore(subscribe, () => navigator.onLine)`.
- `SystemStatus()`: needs `useOnline`, a polling interval tied to power tier, and a snapshot fetch with `Promise.allSettled` over `/ci/runs`, `/ai/status`, `/printer/status`.
- `ViewTabs`: a CSS-only horizontal scroll row under 767px.
- `Notice({ tone: "info" | "error" | "warn", children })`.

## 6) Variants worth offering

1. **Idle sort arrows**: always show the up and down neutral icon on sortable headers (project rule), fully on by default.
2. **Sheet on phone vs centred modal**: keep the bottom sheet, or use a centred dialog on all widths.
3. **Inbox in its own place**: a notifications tab or a bell with an unread count, instead of inside the status sheet.
4. **Offline as a banner plus queue**: a persistent offline bar with pending counts, instead of per-action messages only.
5. **Theme choice that follows the account**: store the theme server-side, not only `localStorage`.
