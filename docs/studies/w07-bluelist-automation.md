# W07: Blue List automations, node editor, assistant, history, backup

Read-only study of `C:\Users\demersa\Documents\GitHub\blue-list`. Paths are relative to that repo. Only what was read in files is reported.

## 1. Inventory

| Feature | Files | Key names |
|---|---|---|
| Automations page (list, templates, runs, undo/redo) | `automations.html`, `components/automations/automations-ui.js`, `automations-ui.css` | `AutomationsUI.mount(root)`, `state.workflows`, `undo[]`/`redo[]` (JSON snapshots), URL params `id`, `tab=connectors`, `provider` |
| Node editor (pan/zoom, pins, wires, settings panel) | `components/automations/automations-editor.js` (360 lines), `automations-panels.js` | `AutomationsEditor`, `ctx.commit`, uses shared `GraphCanvas` (same as Mindmap) |
| Workflow model (pure, no DOM) | `components/automations/automations-model.js` | `registerProvider`, `registerNode`, `makeNode`, `makeEdge`, `connect`, `wireError`, `reaches` (cycle check), `order`, `issues`, `simulate(w, event)`, `normalize`, `load`/`save` (localStorage key `blue-list/automations`) |
| Node catalog | `components/automations/automations-nodes.js` | Triggers: `telegram.in`, `schedule.in`, `webhook.in`, `slack.in`, `discord.in`, `whatsapp.in`, `email.in`. Logic: `filter`, `template`, `wait`. Actions: `assistant.ask`, `card.create`, `card.complete`, `note.create`, plus soon-only sends. Data types: `Message`, `Text`, `Task` (`DATA_TYPES`, `ALSO_ACCEPTED`) |
| Connectors tab | `components/automations/automations-connectors.js`, `automations-api.js` | providers: telegram, discord, slack, webhook, assistant (OpenRouter), whatsapp/email marked `soon` |
| Server engine | `workers/trello-sheet-sync/src/work/automations/engine.js`, `schedule.js`, `handlers.js`, `service.js`, `routes.js`, `account.js`, `crypto.js`, `store.js` (under `src/work/`) | `PermanentError`, `RETRY_DELAYS_MS = [500, 2000]`, `STEP_TIMEOUT_MS = 30000`, checkpointed steps, `nextRun({time, day}, after, tz)` default `America/Toronto`, AES-GCM secrets (`crypto.js`), signed webhook URLs |
| Assistant dock (bottom bar on every view) | `components/shared/assistant-dock.js` (620), `assistant-dock.css`, `assistant-dock-settings.js`, `assistant-dock-prefs.js`, `assistant-dock-boot.js` | `AssistantDock.mount({ t, after, onRefresh, isBusy })`; drag top edge to resize, click to fold, dbl-click to reset height |
| Assistant composer (attach, settings chips) | `components/shared/assistant-composer.js`, `components/agent/assistant-chat-composer.js`, `assistant-mount.js`, `assistant-welcome.js` | `AssistantComposer.attach({ root, host, input, t, onChange, onError })` |
| Style/behaviour customization | `components/shared/assistant-dock-settings.js` | chip groups: Outils (`read`/`write`/`all`), Puissance (`fast`/`balanced`/`deep`), Contexte (`none`/`focus` 20/`standard` 60 tasks), Modèle |
| Assistant prompt voice rule | `components/agent/agent-context-system.js` (lines ~97-110) | `voiceLines` (prompt text only) |
| History panel (generic, undo/redo) | `components/shared/history-panel.js` (465), `history-panel.css`, `auto-history.js` | `HistoryPanel.create({ key, max, apply, canToggle, verb, after })`, `TYPES` (archive, create, edit, progress, field, dates, move, reorder, delete, merge) with tones; `TOAST_MS = 8000`; `FILTERS` (Tout, Archivages, Modifications) |
| Auto-history for other pages | `components/shared/auto-history.js` | `key 'tp-auto-history:<page>:<board>'`, `max: 60`, `MAX_BYTES = 40000`, `INPUT_MS = 10000`, `MERGE_MS = 4000`, `window.__workOnChange`, `window.__workReplay` |
| History page + row comparer | `components/history/history-page.js` (207), `history-ui.js`, `history-compare.js` (92), `history-page.css`, `history-ui.css`, `card-history-*.js` | `compare()` on row click; `sides(e)` returns [before, after]; `text(v)` pure formatter (drops 24-hex Trello ids and `id*` keys); `open(entry, head)` dialog; `column('Avant'/'Après', ...)` with `-`/`+` marks |
| Backup: Google Drive copy | `components/work/backup-ui.js` (323), `backup.css` | Sauvegardes section of Settings; `/app/api/google/*`; auto-saves to Drive after each change; Sheet on/off, restore, export, disconnect |
| Backup: this device | `components/work/backup-local.js` (102), `work-saves.js`, `work-account.js` | `window.WorkSaves.localInfo()`; `download(name, data)` (JSON, revokes URL after 1 s); `row(iconName, label, name, data)` |
| Backup page | `backup.html` (452 bytes, thin shell) | |

No voice input or output was found: no `SpeechRecognition`, `webkitSpeech`, `SpeechSynthesis` or `getUserMedia` in `components/` or the assistant HTML. Voice exists only as a prompt rule. Do not report voice chat as built.

## 2. How the best ones work

- **Node editor, pure model.** Workflows are plain JSON (`{ id, name, enabled, nodes, edges }`). `automations-model.js` has no DOM or network, so `connect` rejects bad wires through `wireError` and `reaches` (cycle check) before the UI draws anything. Good for tests (`test/automations-model.test.js`, `automations-engine.test.js`).
- **Engine resilience.** `engine.js` runs independent branches in parallel, retries each step with growing delay (500 ms, 2 s), applies a 30 s timeout, and checkpoints each finished step, so an interrupted run resumes without repeating side effects. `PermanentError` skips retries for bad settings.
- **History with per-entry before/after.** `history-compare.js` shows a left/right dialog for any row. `sides(e)` tries several field shapes in order and falls back to the title for create/delete. Readable output: booleans become Oui/Non, nested objects become `key : value` lines, Trello ids are hidden.
- **Generic history panel.** `HistoryPanel.create` takes a storage key, a max count, an `apply` callback for undo, and a `verb` function. Pages with no history of their own get it from `auto-history.js`, which records changes via `__workOnChange` and replays via `__workReplay`. Input-merge windows (`INPUT_MS`, `MERGE_MS`) group keystrokes into one entry.
- **Assistant dock.** Folded it shows the input plus the last reply on one line. The top edge is draggable to reveal more or less of the conversation, like the Triage split, and double-click resets the height. Lower friction than a modal chat.
- **Settings as chips.** Tools, power, context and model are chip groups with a hint per choice (for example "Peut aussi archiver des tâches"). The hint states the consequence before the user picks, which is the safest pattern for an AI that can write.
- **Backup as a copy the user owns.** `backup-ui.js` states that nothing is needed to use the app and that the Drive copy is the user's own. Local backups are downloadable JSON. Read-only UI, so it cannot damage the board.

## 3. Flaws and what to avoid

- Undo in `automations-ui.js` stores whole `JSON.stringify(state.workflows)` snapshots (lines ~118, 348, 368-371). Memory grows with every edit. Avoid in ports: store patches or cap depth.
- `auto-history.js` caps history at 60 entries and 40 KB per entry, and the caps are silent. Users cannot see that older changes were dropped.
- `history-compare.js` `text()` hides 24-hex Trello ids and `id*` keys by regex. A non-Trello identifier that matches would be hidden too. Check that the rule is intended.
- `schedule.js` defaults the time zone to `America/Toronto`. Users elsewhere get wrong run times unless the zone is passed in.
- Connector secrets are stored encrypted, but the key is a plain SHA-256 of `automations:${secret}` (`crypto.js`), not a slow KDF. The strength depends on `SESSION_SECRET` entropy.
- Node types `whatsapp` and `email` are marked `soon` but still appear in the connector list. A user can see them and not use them.
- Without a server, `automations-model.js` saves to localStorage and only simulates (per the file header). Two states can diverge silently when the server comes online.
- `history-panel.js` has `TOAST_MS = 8000`: an undo toast disappears after 8 s. Short for a destructive action on slow screens.

## 4. Design tokens seen

- Radius: `--tp-r-ctl` and `--tp-r-panel`. The retro skin (`components/shared/themes-skins.css`) sets both to `0px`. Automations CSS uses `--tp-r-panel` for panels and `--tp-r-ctl` for icon buttons. Badges use `999px` (pill). Tiles use `8px`, flow tiles `7px`.
- Colours: retro skin `--tp-bg`/`--tp-surface` `#c0c0c0`, `--tp-surface-subtle` `#d4d0c8`, `--tp-border` `#a0a0a0`, `--tp-border-strong` `#808080`, `--tp-primary` `#000080`, `--tp-success` `#005200`, `--tp-danger-text` `#900000`, `--tp-input-bg` `#ffffff`, `--tp-shadow: none`.
- Automations tone colours (`automations-ui.css`): when `#8270db`, if `#cf8a1a`, AI `#cc4fae`, do `#22a06b`, send `#388bff`.
- Data-type colours (`automations-model.js` `DATA_TYPES`): Message `#4da3ff`, Text `#c792ea`, Task `#3ddc97`.
- History tones (`history-panel.js` `TYPES`): ok, info, warn, danger, violet (names only, values in its CSS).
- Font: "the app font" (per `themes-skins.css` header). Icons: Tabler (`ti ti-*`).
- Spacing: panels `padding: 12px 14px`, tile gap `8px`, template cards `14px`. Switch 30x18 px.

## 5. Port to React notes

- `<AutomationsPage />` props: none, reads `?id`, `?tab`, `?provider` from URL. State: `workflows` (Zustand), `openId`, `tab`, `undo`/`redo` (Zustand slice or reducer). Queries: TanStack Query for runs and remote state (`runs`, `hooks`, `queued`, `ready`).
- `<WorkflowEditor workflow onCommit />`: state is local view (zoom, pan, selection, test message). Props: `workflow`, `nodeTypes`, `onCommit(next)`. Built on React Flow or a custom SVG canvas; the Mindmap canvas can be reused.
- Model (pure TS, Zod-validated): `connect(w, from, to)`, `wireError(w, from, to)`, `reaches(w, from, to)`, `order(w)`, `issues(w)`, `simulate(w, event)`, `normalize(raw)`. Use Vitest for these.
- `registerNode(def)` becomes a typed registry: `{ id, name, icon, category, inputs, outputs, config, run }`.
- `<ConnectorsTab providers />`: props `providers`, `onSave(id, fields)`. Secret fields are write-only.
- `<AssistantDock t onRefresh isBusy />`: state `height`, `folded`, `lastReply`. Drag handle on the top edge with pointer events; double-click resets.
- `<AssistantSettings groups value onChange />`: chip groups, each `{ key, icon, label, options: [{ id, icon, label, hint }] }`.
- `<HistoryPanel storageKey max apply verb />`: hook `useHistory(key, max)` returning `{ entries, undo, redo, canUndo, canRedo }`. Persist to IndexedDB or localStorage with a byte cap.
- `<HistoryCompare entry />`: props `before`, `after` (strings), dialog via `<dialog>`. Pure `diffSides(entry)`.
- `<BackupPanel />`: queries `driveStatus`, `localInfo`; mutations `toggleSheet`, `restore`, `exportJson`, `disconnect`.
- `<DownloadRow icon label name data />`: calls `URL.createObjectURL`, revokes after the click.

## 6. Variants worth offering

1. **Canvas vs list automations.** Node graph as now, or a linear "steps" list with the same model. The list is easier on phones.
2. **Dock vs side panel for the assistant.** Keep the bottom dock (drag-resize), or move the assistant to a right rail with the same chips.
3. **Chip settings vs a sheet.** Inline chips (now) or one settings sheet with radio groups.
4. **History: toast-undo vs timeline.** Keep the 8 s toast, or a full timeline with compare (the current row dialog).
5. **Backup: Drive-first vs device-first.** Drive auto-save as the primary, or local JSON download as the primary with Drive as an option.
