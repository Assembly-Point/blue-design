# Blue Design study 02: Blue List

Read-only study of `C:\Users\demersa\Documents\GitHub\blue-list` (static reading of code and headers, nothing run). Paths are relative to the repo root.

Architecture in one paragraph: Blue List is a vanilla JS app (no framework bundler for pages) made of HTML pages at root, shared modules in `components/shared/`, one folder per feature in `components/<feature>/`, and a Cloudflare Worker for the open app. Trello is the source of truth for board data; the Worker (`workers/trello-sheet-sync/`) serves `/app/api/*` (auth, Google, automations, status) and `/roadmap/api/*`. Edge router: `worker/index.js` (30 lines). Most feature modules follow a split: `*-model.js` (pure logic, unit-tested in `test/`), `*-trello.js` (I/O), `*-ui.js` (DOM). Every module starts with a `Role:` header comment, which is a good convention to keep.

## Feature inventory

### 1. Settings page (`settings.html`, 2273 lines, 96 KB)
- Where: `settings.html`; section switcher `components/shared/settings-nav.js` (URL `?section=`); search index `components/shared/settings-index.js` (fuzzy, accent- and typo-tolerant, English words included); card-to-section map is an array of `[cardId, sectionKey, title, icon, extraWords]`.
- Sections (keys from settings-index): `appearance` (Thème, Schéma de couleurs, Schéma de progrès, Affichage), `language` (Langue), `tasks` (Objectifs, Statut, Rôles, Autorisation, Journée, Gantt, Fonctionnalités), `people` (Mon profil, Personnes, Lieux), `assistant`, `security` (Sécurité), `saves` (Sauvegardes), `developer` (Débogage, Expérimental, Mode développeur, Démonstration).
- How it works: one group of cards visible at a time; search shows every card; phones (no side panel) see every card stacked.
- Best: the card-to-section index plus fuzzy search makes a long settings page findable. The `?section=` URL state is clean.
- Flaws: 23 cards in one HTML file; the section list is hand-maintained in three places (HTML ids, settings-nav, settings-index), so drift is likely. Developer and experimental toggles sit next to user settings.

### 2. Security section (`components/work/security-ui.js`, open app only)
- Where: `components/work/security-ui.js`; API in `workers/trello-sheet-sync/src/work/app.js` (`POST /app/api/erase`, `/app/api/delete-account`).
- How it works: hidden unless `window.__WORK__.app === 'app'`. Two destructive actions (erase data, delete account) behind a typed confirmation word: the submit button stays disabled until the input equals `T.word`. Erase also wipes the local browser store (`saves.wipeDevice()`) before redirecting.
- Best: typed-word confirmation for irreversible actions, with local and server wipe in one flow.
- Flaws: no account info panel and no list of active sessions in this section. Multi-account sessions exist (`work/accounts.js`, one cookie per account, max about 5) but no UI shows or revokes them. Gap versus the requested "account info, sessions" view.

### 3. Roadmap page (`roadmap.html`, `components/roadmap/`, `workers/trello-sheet-sync/src/roadmap.js`)
- Where: page is a thin shell that redirects to `about?section=roadmap` (About page). UI `components/roadmap/roadmap-ui.js` (vote button `rm-vote`, `aria-pressed`), pure model `roadmap-model.js` (`visibleIdeas`, `countByStatus`, `flipVote`, `splitProjects`, URL state keys `tab`, `status`, `sort`). Worker: `roadmap.js` (`LIMITS`: title 120, body 600, 5 ideas per voter; duplicate title check; author auto-supports own idea; ops `list`, add, vote).
- How it works: ideas have a status (`idea`, `done`, and in-progress states set in code). Users add ideas (limited), vote, unvote. Voter identity is an anonymous id per browser sent in header `x-voter`. Second tab "Projets" is read from `roadmap.json`, built by `scripts/roadmap-build.js` from `handoffs/*.md`: progress = share of ticked `## Plan` checkboxes. Dynamic updates come from the build, not a live feed.
- Best: votes plus a build-generated progress tab that is always in sync with the team's own handoff files; state in the URL; closed ideas show "Terminé : le vote est fermé".
- Flaws: `x-voter` is a client-supplied id, so vote stuffing is trivial (no account binding, no rate limit seen). Seeded starter ideas live in code. Projects tab reflects dev handoffs, not user-facing roadmap items, so the audience mixes internal and public content.

### 4. Status page (`status.html` redirects to `about?section=status`; `components/about/about-status.js`)
- Where: `components/about/about-status.js`; server `workers/trello-sheet-sync/src/work/status.js` (`GET /app/api/status`, public). Health route `/app/api/health` is timed separately.
- How it works: the server probes each outside service (`probe` URL) and returns `state` per service (`up`, `warn`, `down`, `unknown`); the client shows an overall verdict ("N services perturbés") and lists "Services externes" with a link to each vendor status page. Services: Cloudflare, Google Workspace, Trello, GitHub, OpenRouter, OpenAI, Anthropic, Tavily, Unsplash, Resend, Open-Meteo, OpenStreetMap, Microlink, jsDelivr.
- Best: the verdict-first layout plus per-service role text ("Connexion, Drive, Sheets, Agenda") and vendor status links; all-unknown is handled as its own state.
- Flaws: the status is folded into About (not its own page), so it is hard to link. Server-side probes make the public endpoint an amplifier for outside calls; no history or incident timeline.

### 5. About page (`about.html`, `components/about/about-page.js`)
- Where: `components/about/about-page.js` (`?section=` with three sections: Nouveautés, Feuille de route, État); `about-page.css`; changelog from `build-info.json`.
- How it works: a side panel of sections; `ViewTabs.showSection` keeps the highlight in sync; ROADMAP_KEYS are removed from the URL when leaving the roadmap.
- Best: one page for "what changed, what is next, is it up", which is the right grouping for a public trust page.
- Flaws: "Nouveautés" reads build info rather than the changelog file, so wording depends on commit titles.

### 6. 404 page (`404.html`, 2.6 KB)
- Where: `404.html` at root.
- How it works: static page, French, heading "Page introuvable", one sentence ("Cette adresse n'existe pas. Connectez-vous pour ouvrir Blue List.") and a sign-in link. No search, no suggested pages.
- Best: honest, short, in the user's language.
- Flaws: does not guide the user (no links to roadmap, docs, status, search). Compare with the requested "404 that guides the user". Recommended extraction target: a 404 with the three most likely destinations and the quick-find box.

### 7. User profile (`components/profile/user-profile.js`, `profile-settings.js`, `profile-people.js`, `profile-places.js`, `profile.html`)
- How it works: profile is stored in a cache (`rememberProfile`, `cachedProfile`) and normalized (`emptyProfile`, `normalizeTimeFormat`, feature flags `FEATURE_KEYS`, experimental flags). Profile page is a 16-line shell; settings card "Mon profil" lives in Settings.
- Best: normalization on read, feature flags and experimental flags in one profile object.
- Flaws: profile fields are spread between Settings, Profile page and People, so the user does not know which is the source.

### 8. Onboarding (`onboarding.html`, `components/onboarding/`)
- Where: `onboarding-ui.js`, `avatar-step.js`, `import-ui.js`, `import-model.js`, `import-files.js`, `theme-demo.js`, `onboarding.css`.
- How it works: six steps in order: Apparence (`palette`), Profil (`user`), Avatar (`mood-smile`), Journée (`sun`), Vue de départ (`rocket`), Importer (`file-import`). Step is in `?step=`, Enter advances, going back keeps pasted text. Each control writes the same stored settings as Paramètres. Import accepts pasted list, CSV/TSV, file (Word, Excel, PDF, text, CSV) or a Google Sheet, all filling one text box.
- Best: each step writes the real settings (no duplicate state); the import has one entry box for four sources; theme preview inside the first step.
- Flaws: six steps before the user sees a task; no skip-all visible in code header. Shown once, reopened from Avancé.

### 9. Wiki and docs (`docs.html`, `docs/`, `components/docsite/docsite.css`, `scripts/build-docs.js`)
- Where: `docs/*.md` (app, architecture, ux-philosophy, guide/, entities, sheet-sync, trello-setup, outlook-*); `docs.html` is a documentation page for browsers, while `/docs` for Trello's iframe or the Worker serves the Documents view (`documents.html`). Worker logic in `worker/index.js`.
- How it works: docs are Markdown in `docs/`, built by `scripts/build-docs.js`, with a folder `docs/guide` and images in `docs/img`. Documentation is a separate site style (`docsite.css`).
- Best: docs as Markdown in the repo, built to a site, with the same redirect split (browser versus embedded) handled explicitly in the router.
- Flaws: `/docs` is overloaded (documentation for people, Documents view for the Trello iframe), which is confusing for anyone who lands there by URL.

### 10. Visible tests page (`components/testing/gym.js`, route `/testing/gym`)
- Where: `components/testing/gym.js`, `gym.css`; node tests in `test/` (236 files); browser tests in `e2e/` and `sandbox/e2e/`; `playwright.config.js`, `scripts/run-tests.js`, `scripts/run-e2e.js`.
- How it works: the gym renders every component under any theme and mode from the URL (`?theme=&mode=`) without saving the user's settings. Tests run in Node and Playwright; no public test-results page was found.
- Best: a component gallery that is a theme-QA tool, with URL-driven state and no side effects on the user's choices. Strong candidate for Blue Design "showcase" pages.
- Flaws: it shows components, not test results. Gym coverage is not compared to the component list.

### 11. Brand page (`brand/index.html`, `brand/design/language/`, `brand/brand-logotype.js`, `brand/avatar/`)
- Where: title "Blue List · Marque", description "Logo, couleurs et police de Blue List"; `brand/design/language/language.js` and `language-data.js`; logotype script; avatar sample.
- How it works: a static page showing logo, colours and font, with the language tokens in a JS data file.
- Best: brand tokens in one data file the page renders from.
- Flaws: static page, not linked to `components/shared/tokens.css`, so the two can drift.

### 12. History page (`history.html`, `components/history/`)
- Where: `history-page.js` (Avancé page), `history-ui.js`, `history-compare.js` (left = before, right = after), `card-history-history.js`, `card-history-describe.js`, `card-history.parts.json`; shared panel `components/shared/history-panel.js`.
- How it works: one list of changes across every view (Tableau, Gantt, Kanban, Documents). Clicking a row opens the before and after of that change. IDs are 24-hex (`ID` regex in compare). Data comes from Trello card actions.
- Best: before/after comparer on any change, with a card-level history panel reused by several views.
- Flaws: history depends on Trello's action log, so retention and granularity are Trello's.

### 13. Automations (`automations.html`, `components/automations/`)
- Where: `automations-ui.js` (list, runs, templates), `automations-editor.js` (node editor on `GraphCanvas`), `automations-nodes.js` (channels and node types, shared with the Worker; `live` marks what the Worker runs, currently 8 nodes marked live), `automations-model.js` (concept stage, pure logic), `automations-panels.js` (side settings and run drawer), `automations-connectors.js`, `automations-api.js` (saves and runs through the Worker in the open app; simulates elsewhere).
- How it works: each workflow is JSON nodes with typed pins; blocks are written as sentences with a verb ("Quand je reçois...", "Si...", "Créer une carte"); runs listed underneath with a timeline.
- Best: blocks as sentences, typed pins, and a visible "live versus concept" flag per node type. Good model for Blue Design "workflow" components.
- Flaws: most node types are not live yet; the flag protects users but the UI still shows them.

### 14. AI assistant (`assistant.html`, `components/agent/`, `components/shared/assistant-dock.js`)
- Where: `agent-ui*.js` (chat chrome, split in parts per `agent-ui.parts.json`), `agent-chats*.js` (ChatGPT-style list, grouped by day, archive), `agent-connect.js` (OpenRouter sign-in via OAuth PKCE; others need a pasted key), `agent-guides.js`, `agent-memory.js`, `agent-suggest*.js`, `agent-blocks.js` (safe rendering), `agent-stats.js`, `assistant-dock.js` (docked box on every view), `assistant-dock-settings.js` (tools access, power, context size, model).
- Voice chat: `agent-ui-listen.js` exists (1152 lines, a mount part), but no speech API was found in `components/agent/`, so voice is not verified as working.
- Style customization: the assistant's own look and avatar (`avatar-step.js`, `agent-ui-face.js`, "Avatar" onboarding step).
- Best: one assistant box across views (dock, page and onboarding share the same `AssistantComposer`); provider choice with OAuth where available; safe block rendering.
- Flaws: voice claim unverified; assistant settings exist in three places (dock, Settings, onboarding).

### 15. Developer mode toggle (`components/profile/dev-mode.js`, `dev-mode.css`)
- How it works: gathers IDs, build and environment facts so the user can copy them into a bug report ("Copy ID" style); pure formatting in `formatReport`, live data in `collect()`.
- Best: one button to copy a bug-report block.
- Flaws: hidden in Settings under "Développeur"; the toggle is named after the mode, not the outcome.

### 16. Debug console and logs (`console.html`, `components/console/console-ui.js`, `components/shared/debug-log.js`, `console-log.js`, `error-panel.js`)
- How it works: every page writes to a shared buffer (`TpDebug.consoleLines`); the console page shows logs, warnings, errors and uncaught errors, updated live, with level filters (`LEVELS`).
- Best: one shared buffer across pages, live updates, level filters in the UI.
- Flaws: Avancé-only page; no export button seen in the header.

### 17. Google sign-in and Google Drive (`workers/trello-sheet-sync/src/work/`: `auth.js`, `accounts.js`, `google.js`; front `components/work/work-account.js`, `backup-ui.js`, `trello-link-ui.js`)
- Where: routes listed in the Worker header: `GET /app/api/auth/google` (sign in, any verified Google account), `/google/callback` (sign-in or Drive connect, told apart by signed state), `/google/add` (another account), `/google/connect` (Drive write permission), `/google/calendar` (calendar permission), `GET /app/api/google` (status, never the token), `POST /google/save`, `/google/restore`, `/google/disconnect` (revokes token), `/google/config` (Google Sheet copy on or off).
- How it works: sign-in is separate from data permissions; Drive and Calendar scopes are requested later, incrementally. Account switcher ("Ajouter un compte") lists signed-in Google accounts; `/work` is limited to an allowlist (`WORK_ALLOWED_EMAILS`).
- Best: incremental consent (Drive and Calendar asked only when used); one account switcher with multiple sessions; token never sent to the browser.
- Flaws: no visible "Google sign-in" button on the landing page in this code (it sits in the account menu and Settings); the first-class sign-in the coordinator asked for would need a prominent entry point.

### 18. Saves: local, cloud and Drive (`components/work/work-saves.js`, `backup-local.js`, `backup-ui.js`, `components/shared/` ; `work-sw.js`)
- How it works: local journal and snapshot in IndexedDB (`bluelist-saves`, stores `ops`, `kv`, `lost`); a status icon top right (green when kept on this device, red when the browser refuses); Google Drive backup via the Worker; a service worker (`work-sw.js`) keeps pages and scripts for offline use.
- Best: three layers with one status icon; "remote values we replaced" are kept (no silent loss); offline-first.
- Flaws: three save destinations with separate restore paths; a user must understand the difference.

### 19. Backup (`backup.html`, `components/work/backup-local.js`)
- How it works: "Cet appareil" part of Sauvegardes lists local copies with time-ago; each row downloads a file (`download(name, data)`, object URL revoked after 1 s).
- Best: per-copy download with age shown.
- Flaws: restore is not in this file; it is in the import flows.

### 20. Performance page (`performance.html`, `components/performance/performance-ui.js`)
- How it works: reads browser Navigation Timing for the page's own load (no third-party script), Avancé-only.
- Best: honest, client-measured, no tracking.
- Flaws: one page load only; no history.

### 21. Calendar (`calendar.html`, `components/calendar/`)
- Where: `calendar-ui.js` (Google-Agenda layout: top bar with today, arrows, period, view; left column with create, small month, calendars; URL `?mode=&date=`), `calendar-grid.js` (month and week/day time grid), `calendar-drag.js` (pointer drag, resize, create; finger must hold first), `calendar-popup.js` (Google-style create/edit box), `calendar-relative.js` ("dans 25 min", "Aujourd'hui"), `calendar-pending.js` (client-side prediction so a reload mid-save does not pull items back), `calendar-data.js` (Google events via `/app/api/calendar` plus Trello cards).
- Best: optimistic write patch that survives reloads; relative date words; drag with hold-to-scroll on touch.
- Flaws: Google events only in the open app; outside it, only cards show.

### 22. Gantt (`gantt.html`, `components/gantt/`)
- Where: `gantt-model-day.js` (view modes day, week, month, year, row geometry), `gantt-model-section.js`, `gantt-model-sort.js`, `gantt-ui-bar.js`, `gantt-ui-chart.js`, `gantt-ui-row.js`, `gantt-ui-subtask.js`, `gantt-filters.js` (stacked multi-level sort, e.g. "Statut then Priorité then Nom"), `gantt-table-look.css`, `gantt-trello.js`.
- How it works: rows are projects, tasks and subtasks; bars drag to change dates, saved to Trello; holidays in settings ("jours fériés").
- Best: four zoom modes, multi-level sort stack, the same row model as Table.
- Flaws: data is Trello-bound, so offline or non-Trello use is not possible.

### 23. Kanban (`kanban.html`, `components/kanban/`)
- Where: `kanban-ui.js` (columns = Trello lists, cards as tiles), `kanban-model.js`, `kanban-ui-move.js`, `kanban-ui-smart.js` (smart columns), `kanban-ai.js` ("Ask the AI" free-text instruction).
- Best: AI instruction box that is a clear feature, not a hidden chat.
- Flaws: columns are Trello lists, so the list names drive the UI.

### 24. Mindmap (`mindmap.html`, `components/mindmap/`)
- Where: `mindmap-ui.js` (SVG graph of tasks, people, places and goal hierarchy), `mindmap-ui-node.js`, `mindmap-ui-edge.js`, `mindmap-ui-group.js`, `mindmap-model-level.js` and `mindmap-model-hull.js` (pure graph; hull = grouping outline), `mindmap-goals-trello.js` (vision, mission, goal, unit of work). Shared canvas `components/shared/graph-canvas.js`; wire routing `graph-route.js` (avoids boxes).
- Best: one shared graph canvas used by Mindmap, Parcours and Automations; wire routing that avoids boxes; isolation mode (one subject stays bright, rest fades).
- Flaws: SVG graph with many nodes may slow down; no keyboard-only path noted.

### 25. Node and workflow editor (Automations, Parcours)
- Same canvas as Mindmap (`GraphCanvas`). Verb palette left, blocks with pins, settings right, runs below (see feature 13). Parcours (`journey.html`, `components/journey/`) is a "next action queue" over a map of missions, projects and dependencies (`journey-model.js`).
- Best: one canvas component reused in three places.

### 26. Table (`table.html`, `components/table/`)
- Where: `table-ui.js` (spreadsheet grid of cards), `table-model.js`, `table-trello.js` (every cell edit written to Trello), `table-ui-multi.js` (multi-select), `table-ui-section.js`, `table-ui-statut.js`, `table-menu.js` (right-click menu), `table.css` in `table-ui.css`.
- Sort, edit and search: sorting by column header, inline cell editing, the global quick-find (`quick-find.js`, Ctrl+F) and view filter box share one search text (`search-scope.js`). Collapse: sections (`table-ui-section.js`).
- Best: right-click menu rich enough for daily work; each cell edit is written at once (no save button); shared search text across views.
- Flaws: no column visibility or saved view presets seen in the header comments.

### 27. Entities (`entities.html`, `components/entities/`)
- Where: `entities-interview.js` and `entities-interview-ui.js` (default creation: type a name, answer one short question at a time), `entities-composer*.js` (ONE page to create an entity, with archetypes), `entities-model-core-*.js` (entity-component model, ECS-style), `entities-systems*.js` (declarative rules, validated against the schema by AI), `entities-reality*.js` ("Reality map": from a name, infer the kind of thing, e.g. a drink in a bottle), `entities-library*.js` (ready-made ontology), `entities-level-ui.js` (gauge field slider), `entities-directories.js` (People and Places directories).
- Best: interview-first creation (one question at a time) is the strongest UX idea in the repo; AI answers validated against a schema.
- Flaws: ECS vocabulary (Systems, Components) is heavy for end users; large surface (17 files).

### 28. Popup pattern (`card-open.html`, `popup.html` 335 KB, `components/shared/task-panel.js`, `side-panel.js`, `view-shell.js`)
- How it works: the task opens in a right panel on wide screens and as a full-page view on phones; `view-shell.js` marks `tp-narrow` and `tp-coarse`, turns long-press into the context menu and collapses the Documents list to a drawer. `popup.html` is the Trello power-up popup (a large generated file, not a component to reuse).
- Best: one task editor shown in a side panel or fullscreen, with the same fields (`card-fields.js`, `field-catalog.js`).
- Flaws: `popup.html` duplicates logic; it is a Trello-only surface.

### 29. Shared components (`components/shared/`, about 150 files)
- Notable: `back-button.js`, `tag-field.js`, `add-row.js` (Linear-style "Nouvelle carte" row), `new-card.js` (Linear-style composer), `linear-pick.js` (status picker popover), `linear-keys.js` (single-key shortcuts), `command-palette.js` (Ctrl+K), `quick-find.js` (global settings and content search, `settings-index.js`), `icon-pick.js`, `select-icons.js`, `progress-ring.js`, `context-menu*.js`, `skeleton.js` (loading shaped like each view), `error-panel.js`, `notices.js`, `connection.js` (one place for network state), `isolation.js`, `hide-done.js`, `page-toolbar.js` (one toolbar layout: search left, page tools, grouping), `panel-resize.js` (resizable and foldable panels), `view-tabs.js` and `side-nav.js` (navigation), `mobile-nav.js` (bottom bar), `vvd-icons.generated.js` (icon set).
- Best: primitives with real states (skeleton, connection, error panel) and keyboard shortcuts (command palette, single-key).
- Flaws: about 150 files in one folder; no index file that says which component to use.

### 30. Mobile navigation (`components/shared/mobile-nav.js`, `mobile-nav.css`)
- How it works: under 761 px (CSS `max-width: 760px`), the top tab strip becomes a bottom bar (Dashboard, Tableau, Kanban, Assistant, Plus, with search in the middle) and a "Plus" sheet with all other views. It reads the tabs ViewTabs already built, so a new view appears without code changes.
- Best: derived navigation (no second list to maintain); clear five-slot bar.
- Flaws: breakpoint duplicated in several CSS files (760 and 761 px) and in JS (`NARROW_MAX = 640`); three breakpoints in use.

### 31. i18n (fr and en)
- How it works: Québec French is the base; English is a parallel dictionary. `components/shared/setup-i18n.js` holds `fr` and `en` objects for the install guide; `lang-switch.css` gives a FR | EN segmented switch (`tp-lang`) on the setup guide and docs. Nine shared JS files contain `'fr'` strings; the rest is French text written inline.
- Best: French first with a real EN dictionary; a segmented switch component.
- Flaws: no single message catalog for the whole app; most UI strings are hardcoded French in components, which breaks the rule "UI text lives in message files" from AGENTS.md. Check before reuse.

### 32. Design tokens (`components/shared/tokens.css`, `themes.css`, `themes-skins.css`, `trello-theme.css`, `theme.js`)
- Tokens (prefix `--tp-`): font `Lexend` (fallback system UI); radius `--tp-r-ctl: 8px` (controls), `--tp-r-panel: 12px` (panels); light surfaces `#ffffff`, `#f1f2f4` (subtle); text `#172b4d`, subtle `#44546f`, muted `#56637a`; border alpha `#091e4224`; primary `#0c66e4` (hover `#0055cc`); success `#216e4e` on `#dffcf0`; danger text `#ae2e24`; shadow `none`. Dark mode maps to elevation tokens (`--tp-elev-0..2`), primary `#579dff`.
- Themes (`theme.js` `THEMES`, each with light and dark swatches): Classique, Cristal, Fluide, Tonal, Sauge, Biseau rétro, Vitre bleutée, Vitre ciel, Rayures fines, Studio doux, Pop bonbon (11 styles), with mode Auto, Clair, Sombre. Applied as `:root[data-theme][data-color-mode]`.
- Spacing and type scales: not defined as named tokens in `tokens.css` (only colour, radius and font were found in the first 60 lines). Check the rest before reuse.
- Best: one token file, themes as attribute overrides, swatch preview per theme. Strong parallel to Blue Design.
- Flaws: many themes (11) for one product; tokens are Trello-flavoured (`trello-theme.css`), so the palette name is misleading.

## Best elements to extract into Blue Design (ranked)

1. Themes as data plus attribute overrides (`theme.js` `THEMES` with light and dark swatches; `:root[data-theme][data-color-mode]`). Direct fit for Blue Design theme variants.
2. Settings search index (`settings-index.js`): fuzzy, accent-tolerant, English words, one row per card. Reusable as a generic command or settings finder.
3. Component gallery with URL-driven theme and mode that saves nothing (`components/testing/gym.js`). Core of a Blue Design showcase page.
4. Roadmap with votes plus a build-generated progress tab (`roadmap-model.js`, `workers/.../roadmap.js`, `scripts/roadmap-build.js`), with the vote-limit and duplicate rules, and a fix for the spoofable voter id.
5. Status page verdict and per-service rows (`about-status.js`, `status.js`), with vendor status links and an "unknown" state.
6. Typed-word confirmation for destructive actions (`security-ui.js`).
7. Interview-first creation, one question at a time (`entities-interview*.js`).
8. Shared graph canvas and wire routing (`graph-canvas.js`, `graph-route.js`) for workflow or mind-map views.
9. Shared primitives with real states: skeleton shaped like the view, connection notice, error panel, progress ring (`skeleton.js`, `connection.js`, `error-panel.js`, `progress-ring.js`).
10. Command palette and single-key shortcuts (`command-palette.js`, `linear-keys.js`).
11. Mobile navigation derived from desktop tabs (`mobile-nav.js`).
12. Onboarding that writes real settings, with a one-box import from four sources (`onboarding-ui.js`, `import-ui.js`).
13. Save status with three layers and one icon (`work-saves.js`).
14. Calendar optimistic write patch (`calendar-pending.js`).
15. Dev-mode "copy report" block (`dev-mode.js`).

## Variants worth offering

- Theme picker: (a) swatch grid as now; (b) a single segmented control for Auto, Clair, Sombre plus a dropdown of styles; (c) preview card showing the theme on a real sample component (`theme-demo.js` already does this).
- Roadmap: (a) three columns (Idea, In progress, Done) with vote counts; (b) ranked list sorted by votes with status chips (current); (c) timeline by quarter with a "Next" lane; (d) public changelog-style feed with votes under each entry.
- Status page: (a) verdict banner plus service grid (current); (b) list with sparkline per service (needs history); (c) incident timeline; (d) minimal single-line status for embedding in a footer.
- 404: (a) current one-line text; (b) text plus three suggested destinations (roadmap, status, docs); (c) quick-find search box with recent pages; (d) illustrated panel with the logo and a home button.
- Security: (a) danger zone only (current); (b) account card plus sessions list with revoke; (c) audit log tab; (d) checklist with status per item (2FA, sessions, connected apps).
- Google sign-in: (a) account menu entry (current); (b) prominent "Continuer avec Google" on the landing page; (c) account switcher chips; (d) incremental scope prompts per feature (Drive, Calendar) as in the Worker.
- Settings: (a) sections with a left nav (current); (b) one long scroll with an anchor index; (c) cards with search-only view; (d) split with a live preview pane.
- Tables: (a) spreadsheet grid with sort and inline edit (current); (b) card list on phones; (c) grouped table with collapse per group; (d) table with per-column icons and sort, as AGENTS.md requires.
- Kanban: (a) columns from Trello lists (current); (b) swimlanes by person; (c) compact column with counts only.
- Gantt: (a) four zoom modes (current); (b) week-only dense view; (c) baseline versus actual bars.
- Automations: (a) node graph (current); (b) linear step list; (c) sentence-only builder with no canvas.

## Open items and cautions

- Voice chat and Google Drive restore were not verified at runtime; claims above are from code reading.
- The `/app/api/*` surfaces are split between the Worker and `components/work/`; this study did not read every route.
- Many modules are generated or partly generated (`*.parts.json`, `vvd-icons.generated.js`), so extraction should target the source parts, not the built output.
