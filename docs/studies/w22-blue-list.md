# W22: Blue List, deep read for Blue Design

Read-only study of `Assembly-Point/blue-list` at commit `fb312f1` (depth 1 clone, about 1,260 files, about 250k lines). Earlier Blue List studies (`02`, `w04` to `w08`) were excerpts and grep. This one sent a reader through every JS file of each area; notes with file and line for every claim are kept per slice (listed in section 8).

Findings marked **checked** were re-verified by me against the source after the readers reported. Everything else is the readers' report and should be re-checked before a port.

## 1) Coverage, said plainly

| Area | JS files read in full | Not read |
|---|---|---|
| components/shared (127 files) | 86 of 86 JS (38 in a to h, 48 in i to z), plus the `parts.json` files | `trello-theme.css` (about 5,700 of 6,293 lines), 3 other CSS partly |
| components/agent (assistant, 58) | 41 of 41 JS (18 in the first half, 23 in the second, after a redo of both) | most of `agent-ui.css` |
| components/priority (37) | 33 of 33 | `priority-ui.css` beyond line 200 (10,551 lines): visual rules not studied |
| table, kanban, gantt, mindmap, calendar, keep, journey | 50 of 50 | 8 CSS files partly, `gantt-table-look.css` not at all |
| docs (22 JS) | 22 of 22 | `docs-ui.css` beyond line 150 |
| entities | 23 of 23 | three CSS files, both `parts.json` |
| dashboard | 20 of 20 | 3 CSS partly, 7 test files only named |
| completion, history, automations | 24 of 24 (12 re-read, 12 spot-checked) | 2 completion `parts.json`, CSS beyond 150 lines |
| onboarding, profile, landing, statistics, outlook, drive, roadmap, goals, about, legal, console, performance, statut, testing + 10 root pages | 50 of 50 JS, 10 of 10 pages | 3 CSS partly |
| workers, worker, scripts, docs | about 75 files | `popup.html` (8,551 lines) and `settings.html` partly, `openapi.json` skimmed |
| test/ (239), e2e/, sandbox/ | **no**: structure and about 15 representative files only | the rest |

So: the JavaScript of the product features was read in full; CSS, `popup.html`, the Worker's edge cases and most tests were not. Treat the CSS and `popup.html` as unstudied.

## 2) Blue Design already has (checked)

`Calendar`, `Documents`, `Gantt`, `Kanban`, `MindMap`, `TriageList`, `DataTable`, `Queue` in `packages/data`; `entity-sync.ts`, `board-model.ts`, `document-model.ts`; `Palette.tsx` and `fuzzy.ts` (Damerau-Levenshtein) and `history.ts` in `packages/commands`; `Skeleton.tsx` in `packages/ui`; an assistant store (`packages/systems/src/assistant`, chat only: abort and busy guard, no action tools, no undo, no recap) and `aiMode.ts` (a "?" palette mode); an automations engine with retries (`packages/systems/src/automations/engine.ts`); undo in `NodeEditor`. Most of the value below is therefore pure logic and guard rails inside things we already render, not new screens.

## 3) Ranked port list

Sizes: S under half a day, M about a day, L more. "Pure" means a tested function with no DOM.

### A. Pure logic worth porting first (all S)

1. **Reorder plan** (`keep-model.js:267` `reorderPlan`): midpoint order keys, renumber only when the gap is gone, return only the changed ids. Same idea as `computeCardMovePosition` in `components/priority`. Target: `packages/data/src/board-model.ts`.
2. **One estimate-weighted rollup** (`completion-trello-estimate-scales-complete.js:380`). Blue List's history percent is equal-weight while the live rollup is estimate-weighted, so the same card shows two numbers. Port the weighted one and use it on every surface.
3. **Score module as data** (`components/priority`): baseline score, date pulls, tier lookup, an "is useless" test, and the breakdown as rows the help panel prints. Test it first: the readers found calls in `priority-ui-variant-mount.js` (lines 860 and 926) that pass arguments in the wrong order.
4. **One due and start sync decision** (`decideSync`): the two copies in `trello-badges-due-due.js` and `badges-due-start.js` collapse into one decision table.
5. **Next-action ranking**: late work, then today, then best unplanned (`dashboard-model.js:552-574`); journey queue gives up to two reasons per item (`journey-model.js:526-592`).
6. **Dependency kinds** (needs, after, parts) with done, blocked, waiting, ready and a cycle check (`journey-model.js:127-131, 328-336`).
7. **Calendar layout** (`calendar-model.js`, `calendar-grid.js`): lane layout for overlapping events and "+N more".
8. **Drop zone by pointer position** (`docs-ui-folder.js:842-847`): top 28 percent before, bottom 28 percent after, middle nests.
9. **Table model and command runner** (`docs-table-model.js`, `docs-table-actions.js`): formulas, reference rewriting, pinned-total sort, CSV.
10. **Markdown toggles** (`wrapMarkdownInlineSelection`, `applyMarkdownBlockFormat`, `linkMarkdownSelection`) as pure TypeScript.
11. **Card change labels in French** as pure functions (`card-history-describe.js:41-560`).
12. **Automations model**: typed ports, wire errors, loop check, topological order, simulate, and `publicValues` which strips secrets before anything is stored (`automations-model.js:100-221`). Our engine lacks simulate and secret stripping.
13. **Field rules as data** (`entities-systems.js:73-148`): `{on, when, then}` with a pure `evaluate` and a plain-French `describe`. We have a workflow engine but no field-rule engine.
14. **Ontology lint** (`entities-model-schema-graph.js:209-245`): cycle, relation-nature mismatch with a one-click fix, floating entity, as a pure issue list.
15. **Interview as a reducer** `answer(ctx, card, input)` with batch confirm and reopen (`entities-interview.js:436-708`).
16. **Version history** from the host action log with 15 minute grouping and a line diff (`docs-history.js:86, 132`).
17. **Seeded random UI explorer** with a hostile text corpus and repro steps per failure (`e2e/explorer.js`), as a Playwright run on the demo.
18. **Size guard that can only shrink**, required-file and part-order checks (`scripts/check-structure.js:15, 48-72`), for `scripts/check.mjs`. Their 1,500-line guard does not measure root HTML: **checked**, `popup.html` has one inline script of about 8,240 lines that nothing checks.

### B. Interaction patterns (S to M)

19. **Linked highlight** is already done for `Donut`; the same `active` id idea shows up in Blue List's chart hover and in the context menu. Remaining charts: see W21.
20. **Optimistic save and write queue**: `useOptimisticSave(apply, persist, rollback)` instead of four copy-pasted persist functions (`priority-ui-info-field-*.js`); per-row serial queue that waits while a field is focused (`dashboard-ui-project.js:79-112`); pending overlay with timeout (`calendar-pending.js`).
21. **Undo**: a shared stack of inverse operations with a toast and Ctrl+Z in every view (`journey-ui-sub.js:119-122`, `keep-ui.js:684-719`); **coalesce bursts within 1,200 ms** (`docs-table-ui.js:843`), which `packages/commands/src/history.ts` lacks; domain-scoped cursor with a mute flag while applying (`card-history-history.js:470-483, 599`).
22. **Touch drag hook**: hold timer, slop, Escape cancels, swallow the click (`calendar-drag.js`), plus a touch guard on draggable bars (`view-shell.js`). We have the long press (`ContextMenu.tsx:224`), not the guard.
23. **Graph canvas input rules**: Ctrl-only wheel zoom, pinch rate, 4 px click versus drag, grid snap with Alt to bypass, glide (`graph-canvas.js`); focal wheel zoom with a clamped, eased factor (`dashboard-ui-zoom.js:999-1068`); zoom around the cursor (`docs-ui-cover.js:949-959`). Compare with `ZoomPan` and `zoom.ts` before adding.
24. **Triage**: selection advances after each decision, undo on every decision (`dashboard-ui-project.js:317-324`); a triangle control with a non-zero floor, arrow keys and aria values (`triage-axes.js`).
25. **Quick Find as one palette**: grouped results, recents, page jumps, an "ask the assistant" fallback (`quick-find.js`); typo-tolerant settings search (`settings-index.js`, reuse our `fuzzy.ts`); context menu ranking with per-word Levenshtein and label-initial shortcuts.
26. **Provenance badge** on inherited or default values ("par défaut", "hérité") with one-click reset (`entities-ui-paint.js:936-978`); explainable search that shows recognised type, entity and value mentions as chips (`entities-model-schema-graph.js:500-679`).
27. **Skeletons that remember row counts** and show a live step log after 3 s (`skeleton.js`); a `useFitLabel` hook for chips that must shorten (ResizeObserver, 12 px hysteresis, 120 ms debounce).
28. **Settings**: groups kept in `?section=` with one search across all (`settings-nav.js:9-47`); one debounced save that applies the UI at once and shows saved state.
29. **Diagnostics**: a "copy diagnostics report" button (`profile/dev-mode.js`); console grouping with counts and URL-synced filter and sort (`console-ui.js:41-135`); roadmap vote with optimistic rollback (`roadmap-ui.js:146-154`).
30. **Fader for any 0 to 100 control** (`completion-ui-completion.js:625-651`) and edge-triggered celebration with tier milestones (fires on the transition, not every render); celebration overlay API with a reduced-motion bailout.
31. **Elastic time axis** that stretches short blocks to a minimum height (`today-model.js:304-360`).

### C. Assistant

Missing in Blue Design today (readers' comparison): tool actions, undo, memory, proactive offers, the pointing affordance. Present: streaming chat with a Worker-held key, and the "?" palette mode.

32. **Access modes enforced in code** as a pure `allowedActions(mode, actions)`, not only in the prompt (`assistant-chat-composer.js:15-19`).
33. **Action layer with receipts**: structured failures (code, cause, hint), a per-action recap, a guard that flags prose claiming a change when no action ran (`agent-dream-action.js:537-542, 589-756`), dropped actions reported to the model with the 5 action cap so it can resend (`normalizeActionsWithMeta`), deterministic no-op and recent-change filters before applying.
34. **Closed block-type whitelist** with one normalizer per type and a cap, and a Zod schema per tool (`agent-blocks.js`, `agent-base.js:1219`).
35. **Provider diagnostics** in stages (config, reach and CORS, auth, round trip, JSON mode) and a Markdown export of every API call with the key stripped (`agent-actions.js:496-960`); show real usage from the API (cost, fill percent, cached tokens).
36. **Memory write gate**: only durable facts reach long-term memory (`agent-memory.js:791`).
37. **Arrow Up recalls and edits the last message**, editing truncates later turns (`agent-ui-turn.js:63-139`); multi-select chip send with a cancelable 5 s "C'est tout ?" countdown.
38. **Live step panel** per action (pending, running, done, failed) for batch or bulk AI work (`agent-ui-suggestion.js:14-114`).
39. **Test before save** on connect, so a refused credential never replaces a working one (`agent-ui-lane.js:102-115`).
40. **Fill-in-the-blank suggestion templates** with hole selection, Tab to accept and live chip filtering (`memory-ui.js:62-507`), a fit for the palette "?" mode.
41. **Proactive suggestions** gated by a fingerprint diff, debounce, cooldown and a 10 minute dismissal (`agent-ui-listen.js:697-779`).
42. **Queue-fold** messages sent while busy, and always report dropped or overflow actions (`agent-ui-play.js:14-54`).

### D. Larger or later (M to L)

43. Orthogonal A* wire routing with curve-crossing check and parallel-wire spreading (`graph-route.js`), for `NodeEditor` wires (L).
44. Offline-first three-way sync with base snapshot, conflict copy and one queued pass (`keep-model.js:306`, `keep-sync.js:53-207`); check `entity-sync.ts` first (M).
45. Per-account Durable Object with short TTL caches for boot (`work/api.js:29-57`) (M).
46. Stale-deploy guard: on a missing chunk reply no-store and reload once (`worker/index.js:79-87`); sealed hook tokens with constant-time compare (`automations/crypto.js:9, 40-42`) (S).
47. Outlook ICS export without any OAuth app (`outlook-ics.js:87-164`) (M).
48. Weather as a pure model (WMO code map, advice sentence, stale-while-revalidate) (M); tab autocomplete with confidence tiers and ghost text (M); idempotent demo seeding that records created ids for undo (M).

## 4) Bugs in Blue List itself

Four of these I re-checked in the source (**checked**); the rest are the readers' reports.

- **checked** `/tasks` is broken: `readPushed` is called at `workers/trello-sheet-sync/src/index.js:152` and appears nowhere else in that file (no import, no definition).
- **checked** The sync secret is in the webhook URL path: `index.js:116`, `/webhook/${env.SYNC_SECRET}`. Paths end up in logs. The Trello webhook also has no HMAC check (reported).
- **checked** Undo writes back slim snapshots that cut descriptions to 120 characters (`card-history-history.js:232, 273, 361`). Undoing a change can lose text.
- **checked** The assistant has no `AbortController` anywhere in `components/agent`, so Stop does not cancel the request.
- Silent switch to a free model when credits run out; actions auto-applied with no confirm; history silently cleared when plugin data is full; API key in plain text in Trello member data; refresh tokens in plaintext (`work/store.js:212-213`).
- First visit to Automations overwrites local workflows (`automations-ui.js`); `applyMasterProgress` drops Gantt dates (`data-completion.js:218-247`); `refreshQuiet` overwrites unsaved entity edits (`entities-ui-relations.js:498-511`); delete with no revision check (`entities-trello.js:297-300`); force writes that skip conflicts in Documents; a race that can create duplicate subject documents (`ensureSubjectDoc`).
- Privacy: the place editor sends typed addresses to a geocoder while its copy promises privacy (`info-field-place.js:508`); pasted URLs go to two third-party preview services; an AI call sends document text with no visible opt-in (`docs-entities.js:386-412`); the whole card context goes to LLMs with no redaction.
- Outlook sync prefers the truncated `bodyPreview` over the body (`outlook-graph.js:82`, `outlook-sync.js:212`): static reading only, verify before porting.
- One more for us: undone history rows use strikethrough (`history-ui.css:75-79`); use muted style instead.

## 5) What not to copy

- Files of 1,000 to 1,600 lines, copies of the same persist function, global `M.` and `S.` state, and ordered script parts. We have modules and stores.
- Four copies of "save a field". One `useOptimisticSave`.
- `innerHTML` with data, plain-text secrets client side, secrets in URLs.
- Two different percentages for the same card.
- Trello as the database: much of the code is retry and eventual-consistency handling that we do not need on D1.

## 6) Rules worth adopting from AGENTS.md of Blue List

Features asked for in one view must be checked in Table, Gantt, Kanban, Mindmap and Documents through shared code; every property is its own aligned column; empty values say what they add (with `+` only for create, pencil for set or edit); placeholders dimmed in shared CSS; completed is grayed, blocked shows the "II" icon; no all caps. Several already match our house rules.

## 7) Open questions for Alex

- Start with group A (pure logic, all S, one PR per package) or with the assistant action layer (C, the biggest gap)?
- Do we want the field-rule engine (item 13) and ontology lint (item 14) at all, or is the entities model out of scope for Blue Design?
- Should Blue Design's `check.mjs` get the shrink-only size guard (item 18) now?

## 8) Notes kept (scratchpad, not in the repo)

`A` and `B` shared, `C` and `C2` assistant, `D` priority, `E` views, `F` and `F2-*` docs, entities, dashboard, completion, `G` and `G2` backend and pages. Each has a coverage table, file and line per claim, flaws and port notes. Ask if you want them committed under `docs/studies/w22-notes/`.
