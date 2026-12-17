# W03: Folding and Cards data flows (saves, undo/redo, export/delete, debug log, update check)

Read-only study. Paths are relative to `C:\Users\demersa\Documents\GitHub\`. Only files actually opened or matched by search are cited.

## 1) Inventory

| Feature | Repo | Key files | Key names |
|---|---|---|---|
| Browser autosave (restore on start) | Folding | `v6/src/ui/cloudsync.ts` (header comment: localStorage is always kept) | `startCloudSync`, `followDocument`, `store` event `saved` |
| Local file save target | Folding | `v6/src/ui/cloudsync-local.ts`, `localfilesave.ts` | `createLocalFileTarget`, `pickSaveFile`, `pickOpenFile`, `canSaveToLocalFile` (not opened, named only via imports) |
| Google Drive save target | Folding | `v6/src/ui/cloudsync-drive.ts`, `drivesave.ts` | `createDriveTarget`, `DRIVE_FILE_KEY='folding.v1.driveFile'`, `DRIVE_DEBOUNCE_MS=2000`, `uploadProject`, `DriveAuthError` |
| Save status text (top bar) | Folding | `v6/src/ui/savestatus.ts` | `saveStateLabel(browser, targets)`, `TargetStatus = 'off' \| 'saving' \| 'saved' \| 'error' \| 'needs-access'`, `NO_TARGETS`, `projectFileName`, `loadKeepsTargets` |
| Version history (snapshots, timeline, undo/redo buttons) | Folding | `v6/src/ui/historypanel.ts`, `snapshots.ts` (not opened), `i18n/history-labels.ts` | `mountHistory(store, root, openCompare)`, `HistoryView.attach/dispose`, classes `hist-bar`, `histrow`, `verrow`, `verdel` |
| Settings > Data (export, import, reset, clear) | Folding | `v6/src/ui/settingsdlg-system.ts`, `settingsdlg-wire-system.ts` | `dataHtml()`, `wireData()`, `askFirst(slotId, buttonId, question, confirmLabel, onConfirm)`, ids `s-export`, `s-import`, `s-reset`, `s-clear`, `s-storage` |
| Debug logging mode + live console in Settings | Folding | `v6/src/ui/settingsdlg-system.ts` (`debugHtml`), `v6/src/ui/logpanel.ts` | `mountLogConsole(panel, {closable, onClose})`, `installLogPanel`, ids `s-debug-areas`, `s-diag-copy`, `s-console`; mode radio `data-debug-mode` = off/all/areas |
| Floating log panel (Ctrl+Shift+L) | Folding | `v6/src/ui/logpanel.ts` | `LEVEL_ORDER`, `repeatKey` (repeat counter `x3`), 1000-line DOM cap, `lp-bar`, `lp-line.warn/.error` |
| Update check (About page loop) | Folding | `v6/src/ui/settingsdlg-wire-system.ts`, `v6/src/core/buildinfo.ts` | `checkForUpdate()`, `runUpdateLoop`, `UPDATE_CHECK_INTERVAL_MS=10000`, `UPDATE_SEARCH_MINIMUM_MS=2500`, ids `s-update-spin`, `s-update-status`, `s-reload` |
| Update banner | Folding | none found | Searching "banner" in `v6/src/ui` only returned build-tool refusal banners. No update banner exists. |
| Undo/redo (in memory) | Cards | `src/app/designHistory.ts`, `src/App.tsx`, `src/app/TopBar.tsx` | `DesignHistory {past, future}`, `historyAfterCommit`, `undoStep`, `redoStep`, 100-step cap, `noteUndo/noteRedo`, `header-undo` |
| Undo after archive (6 s toast) | Cards | `src/app/ProjectsPage.tsx` | `Undo` state, `undoArchive`, timer 6000 ms, class `projects-undo`, role `status` |
| Save-status / cloud targets | Cards | `src/settings/SyncSettings.tsx`, `src/views/IntegrationsSection.tsx` (named in grep only) | not opened |
| Export all projects | Cards | `src/settings/SettingsPage.tsx` | `SettingsDataProps {locked, backupOpen, backupMessage, onExport, onToggleBackup, onDownloadBackup, onImportFile}`; button "Export all projects" with `title` explaining private recipient details |
| Import all projects (replace) | Cards | `src/app/useSnapshotIO.ts` | `importSnapshot`, `parseSnapshot`, `restoreSnapshot`, `window.confirm(...)` then `window.location.reload()` |
| Restore backup | Cards | `src/app/useSnapshotIO.ts`, `src/settings/SettingsPage.tsx` | `backupOpen`, `onToggleBackup`, `onDownloadBackup`, panel id `restore-backup-panel` |
| Delete project (confirm) | Cards | `src/app/ProjectsPage.tsx` | `deleteProject`, `confirm({title, message, tone:'danger'})` |
| Debug log (console) | Cards | `src/app/studioLog.ts` | `DEBUG_LOG_KEY='card-studio:debug-log'`, `studioLog`, `studioLogError` (always shown), `studioTimer`, `errorText` |
| Diagnostics checks | Cards | `src/app/diagnostics.ts` | `buildDiagnostics`, `DATA_LIMIT_BYTES=5 MiB`, `TOKEN_BUDGET=1_000_000`, `PENDING_LIMIT=5`, `RECENT_SPANS=50`, `formatBytes/formatMs/formatTokens` |
| Logs page / Health page | Cards | `src/views/LogsPage.tsx`, `src/views/HealthPage.tsx` | named by `AppRoute` in `TopBar.tsx`; not opened |
| Build badge (version, hot reload age) | Cards | `src/app/BuildBadge.tsx` | "Version chip opens the development panel"; no update banner found |
| Toast system | Cards | `src/ui/Toast.tsx` | `ToastProvider`, `useToast()`, `notify(message, tone, actions)`, `LIFETIME_MS` success 3.5 s, info 4.5 s, error 9 s (sticky until dismissed), `MAX_TOASTS=4` |

## 2) How the best ones work

**Folding: autosave fan-out (`cloudsync.ts`).** Every finished browser autosave (`store` event `saved`) is written to each connected target. A different document disconnects the targets, so a file is never overwritten by another project. Wizard previews are never written. A pending Drive upload is flushed on `visibilitychange` to hidden.

**Folding: save status as one sentence (`savestatus.ts`).** `saveStateLabel` ranks news: browser failed, then Drive or file "needs access", then errors, then "Saving…", then the most durable place ("Saved to Drive" / "Saved to file X" / "Saved in browser"). The `dirty` state is never shown to the user as "unsaved".

**Folding: version history (`historypanel.ts`).** One list of snapshots drives three places (History tab, save popover via `attach`, and the timeline). Snapshots come from a 5-minute poll (first at 15 s), an idle timer after edits, and a snapshot on hide. Duplicates are skipped by `withSnapshot`. Clicking a version opens a compare page; it never loads silently. Timeline rows are one button per undo position, with `done/now/undone` states and `jumpTo(position)`.

**Folding: destructive actions asked in place (`settingsdlg-wire-system.ts`, `askFirst`).** The button's slot is swapped for a warning line plus a red confirm and a Cancel focused by default. The question says exactly what is removed. Clear removes `folding.*` keys and the IndexedDB project database, then reloads.

**Folding: live log console shared by two hosts (`logpanel.ts`).** `mountLogConsole` is used both in the dock tab and in Settings > Debug, so they behave the same. Consecutive identical lines collapse into a `×N` counter. Only messages are set with `textContent`. Autoscroll follows only when the reader is at the bottom. Filter by minimum level; copy, save as `folding-log-<timestamp>.txt`, clear.

**Cards: undo that cannot resurrect deleted work (`designHistory.ts`).** Each step stores a whole prior `StudioState`. Physical commands and `project.delete` clear history. Selection, archive and star commands add no step. Capped at 100.

**Cards: undo for archive as a toast-like bar (`ProjectsPage.tsx`).** Archive and unarchive show a `role="status"` bar with Undo for 6 s. Delete uses a real confirm with a danger tone and no undo.

**Cards: toast queue (`Toast.tsx`).** Lifetimes depend on tone. Errors stay until dismissed and offer "Copy for AI". Toasts with actions last 10 s so they can be clicked.

## 3) Flaws and what to avoid

- Folding: `loadKeepsTargets(store.lastLoadLabel)` decides from a label string. This is fragile if a label changes.
- Folding: the snapshot list is stored in localStorage. `saveSnapshots` relies on `setItem` throwing when the quota is full, then drops the oldest half. Silent data loss is possible, and the code notes this.
- Folding: Settings > Data clear uses `indexedDB.deleteDatabase` and `location.reload()` without awaiting the result. Blocked deletes are not reported.
- Folding: the "Update" check is a settings loop that polls `checkForUpdate` every 10 s while the About tab is open. It is not a banner, so users who are not on About do not learn of a new build.
- Folding: the snapshot timeline and the history panel share one timer and one list, which is a good design, but the timeline's `labels` are English and translated only at display time (`historyLabelText`).
- Cards: undo is in memory only. Reload loses the undo stack. History is also cleared by any physical command, so Undo can vanish without warning.
- Cards: "Import all projects" replaces everything after a native `window.confirm`. It is not an in-page confirm, and the text is hard-coded English (not passed through `t()`).
- Cards: export and import strings are hard-coded English in `SettingsPage.tsx` (for example `'Export a JSON snapshot of every project...'`), while other labels use `t()`.
- Cards: the debug log is on by default, and `studioLogEnabled()` can only be switched off by `localStorage`. There is no UI toggle in the files opened.
- Avoid: a delete with no undo and no in-place confirm. Avoid: an update check that exists only inside a settings tab.

## 4) Design tokens seen

Folding (`v6/css/app/01-base-theme-header.css`, dark block then light block):
- Dark surfaces: `--p1: #161b22`, `--p2: #1c2129`, `--p3: #21262d`; border `--b: #30363d`; text `--t: #e6edf3`, muted `--t2: #9da7b3`.
- Status: `--warn: #d29922`, `--bad: #f85149`.
- Light: `--p1: #ffffff`, `--p2: #f6f8fa`, `--p3: #eaeef2`, `--b: #cfd7df`, `--t: #000000`, `--t2: #505a64`, `--warn: #8a5a00`, `--bad: #cf222e`.
- Font: `--font: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`.
- Log panel: `border-radius: 8px` (panel), `5px` (buttons), `4px` (area tags), 13 px icons, `font: 12px/1.4 ui-monospace, Consolas`.

Cards (`src/theme.css`, dark):
- `--bg: #141416`, `--sidebar: #1b1b1e`, `--surface: #222226`, `--surface-raised: #2b2b30`, `--hover: #303036`, `--line: #36363d`.
- Text `--text: #f4f4f5`, muted `--muted: #a1a1aa`.
- Accent `--accent: #818cf8`, `--accent-solid: #4f46e5`, `--gold: #f5bd58`, `--success: #4ade80`, `--danger: #f87171`.
- `--radius: 5px`.

No spacing scale was found in the files opened. Folding uses inline px values in `HISTORY_CSS`, for example `padding:8px`, `gap:2px`.

## 5) Port to React notes

- `UndoRedoControls({ canUndo, canRedo, onUndo, onRedo })`: a pair of icon buttons with `aria-label` "Undo" / "Redo". Use it in `TopBar`. Source: `TopBar.tsx` lines 86-101.
- `useDesignHistory()` (or a Zustand slice): state `{ past: StudioState[], future: StudioState[] }`. Pure functions `historyAfterCommit`, `undoStep`, `redoStep` can be reused as-is. Cap at 100.
- `SaveStatus({ browser: 'saved'|'saving'|'dirty'|'failed', targets: SaveTargets })` renders `saveStateLabel(...)`. Props map to the existing union types.
- `SaveTargetsStore` with `targets`, `connectLocalFile()`, `connectDrive()`, `disconnectDrive()`. Debounce uploads by 2000 ms. Persist the file reference under a versioned key.
- `HistoryList({ entries: {label, time, state: 'now'|'done'|'undone'}[], onJump(position) })` and `VersionList({ versions, onOpen, onDelete })`. Use a `Snapshot {at, name, kind: 'auto'|'manual'}` type.
- `ConfirmInline({ question, confirmLabel, onConfirm, onCancel })`: replaces a button in place, focuses Cancel first. Reuse for "Clear saved data" and "Reset settings". For Cards, `ProjectsPage` already uses an async `confirm()` helper.
- `UndoToast({ message, onUndo, timeoutMs = 6000 })`: `role="status"`. Reuse `ToastProvider` in Cards.
- `LogConsole({ entries, minLevel, onClear, onCopy, onSave })`: subscribe via `useSyncExternalStore` to a ring buffer. Use `textContent` (React text nodes) for messages. Collapse repeats with a count.
- `UpdateStatus({ check: () => Promise<UpdateCheck>, intervalMs = 10000, minSpinMs = 2500 })`: keep the minimum spinner time. Show "Reload now" when a newer build is available.
- `DebugModeRadio({ mode: 'off'|'all'|'areas', onChange })` plus an `areas` text input. Store the value in `localStorage`, following `studioLog`'s key convention.
- Props for `SettingsDataProps` (Cards) are already a good shape: `locked`, `onExport`, `onImport`, `onDownloadBackup`.

## 6) Variants worth offering

1. **Inline confirm (Folding)**: destructive buttons swap in place to "Confirm / Cancel" (keeps user in context, no modal).
2. **Native confirm (Cards today)**: keep `window.confirm`, simpler but not translatable or styled.
3. **Timed undo bar (Cards archive)**: 6 s "Undo" bar after an action, versus permanent undo history.
4. **Status-in-top-bar sentence (Folding)**: one-line save status with ranked news, versus a dot or icon.
5. **Version timeline in a popover or a full tab (Folding)**: the same list drawn in two places, versus a single page.
