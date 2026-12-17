# W05: Blue List meta pages (study)

Read-only study of `C:\Users\demersa\Documents\GitHub\blue-list`. Only what was read in files is reported. Line counts are from `wc -l`.

## 1) Inventory

| Feature | Files | Key names |
|---|---|---|
| Roadmap, ideas + votes | `components/roadmap/roadmap-ui.js` (314), `roadmap-model.js` (107), `roadmap-ui.css` (62); `worker/index.js`; `workers/trello-sheet-sync/src/roadmap.js` (145) | `RoadmapUI.mount`, `RoadmapModel` (`visibleIdeas`, `countByStatus`, `withIdea`, `flipVote`, `splitProjects`, `readState`, `writeState`, `writeSearch`), `handleRoadmap`, `applyRoadmap`, `SEED`, `LIMITS` |
| Roadmap, projects with progress | `roadmap.json` (built from `handoffs/`, `scripts/roadmap-build.js`), `roadmap-ui.js` `projectsView` | `projectRow`, `done/total`, `percent`, `builtAt` |
| Roadmap redirect | `roadmap.html` (40 lines, legacy address) | links to `./about?section=roadmap` |
| About page, 3 sections | `components/about/about-page.js` (104), `about-page.css` (51) | `AboutPage.mount`, `readSection`, `writeSearch`; sections `changelog`, `roadmap`, `status` |
| Changelog section | `about-page.js` `changelog()`, `build-info.json` | `.ab-release`, `.ab-date`, `.ab-items` |
| Status (services) | `components/about/about-status.js` (140); `workers/trello-sheet-sync/src/work/status.js` (123); `status.html` (redirect) | `AboutStatus.render`, `summarize`; endpoint `GET /app/api/status`; `SERVICES` (14 entries), `checkServices`, `statusReport`, `readStatuspage`, `readGoogle`, `combine` |
| Status page shell | `status.html` (36 lines): meta refresh and `location.replace('./about?section=status')` | |
| Note on "statut" | `components/statut/statut-match.js` (420), `statut-trello.js` (1115) | These map Trello list names to categories (Triage, Backlog, En cours, Terminé...). They are NOT third-party status. |
| 404 page | `404.html` (55) | inline script; `/app/api/me` check; `body.checking main {visibility:hidden}`; 4 s fallback |
| Onboarding, 6 steps | `components/onboarding/onboarding-ui.js` (281), `import-ui.js`, `import-model.js`, `import-files.js`, `avatar-step.js`, `theme-demo.js`, `onboarding.css`; `onboarding.html` (125) | `OnboardingUI.mount(host, t)`; `STEPS` (look, profile, avatar, day, start, import); `START_VIEWS`; `?step=`, `?from=`; `finish()`, `save()` queue |
| Docs site (wiki-like) | `docs.html` (277), `components/docsite/docsite.css` (48), `scripts/build-docs.js`; `worker/index.js` redirect for `/docs` | `.ds-top`, `.ds-body`, `.ds-nav`, `.ds-main`, `.ds-doc`; `search-scope.js` |
| Documents view | `documents.html` (served for `/docs` in iframes) | `components/docs/*` (about 30 files) |
| Brand page | `brand/index.html` (366), `brand/brand-logotype.js`, `brand/design/language/` | title "Blue List · Marque"; h2 ids `logo`, `logotype`, `elements` |
| Visible test page | `testing/gym.html` (30), `components/testing/gym.js` (169), `gym.css` (46) | component gallery with `#gymTheme`, `#gymMode` selects (not a test-results page) |
| Test suite | `test/*.test.js` (about 60 files, incl. `roadmap.test.js`), `sandbox/e2e/`, `playwright.config.js` | no user-facing test page found |
| Google sign-in | Status "Connexion Google" row (`signInConfigured`); 404 button "Se connecter" to `/app/` | no dedicated Google sign-in component found |
| Security/account page | not studied (no file read for this topic) | |

No wiki feature was found. `wiki` only appears in `components/docs/docs-live.js`, `docs-ui-block*.js`, and tests.

## 2) How the best ones work

- **Roadmap votes.** Vote flips optimistically (`M.flipVote`), then `M.withIdea` swaps in the server answer; on error the list rolls back to `before`. Voter id is a random id kept in localStorage, validated by `/^[A-Za-z0-9-]{16,64}$/`, sent as `x-voter`. Good: no login, instant feedback.
- **Roadmap state in URL.** `?tab=`, `?status=`, `?sort=` are read and written with `history.replaceState`, defaults omitted. `writeSearch` keeps other keys (`?section=`, Trello params). Good: a link restores the view.
- **Status verdict.** `summarize(report)` gives one sentence (down / warn / ok / unknown), then grouped rows Serveur, Services externes, Connexion, Version. Each row is a 5-column grid (dot, name, role, state, ms). `combine()` makes a failed probe `down`, and an unknown provider state `ok`. Each service has `source` ("provider" or "probe") shown as a tooltip. Good: provider status plus own reachability, cached 60 s (`TTL_MS`), 6 s timeout.
- **404.** One centred card, `noindex`, fr-CA, asks the server if the visitor is signed in and then sends them to `/app/`. Good: minimal, no dead end.
- **Onboarding.** Stepper with clickable dots, `Passer`/`Précédent`/`Suivant`, a `N / 6` counter, and Enter in an input goes to the next step. Saves are chained in a promise queue; failure shows "Échec de l'enregistrement, réessayez." Step lives in `?step=`.
- **Docs.** Sticky 260 px sidebar, `aria-current` on the active item, 780 px reading column, stacks at 720 px.

## 3) Flaws and what to avoid

- `statut-*` names suggest service status but are Trello list categories. Do not reuse the name.
- `combine()` reports `ok` when the provider page is unreachable and only the probe answers (`source: 'probe'`). A green state with no provider evidence.
- `checkServices` returns `state: 'unknown'` for all when every probe fails, but does not cache it, so each poll retries (intended, but unbounded load under outage).
- Status has no history or uptime bars; the "État" is only a snapshot, and `status.html` is a pure redirect.
- 404 hides `main` (`visibility:hidden`) while checking; if `/app/api/me` hangs, the blank lasts 4 s. No suggested pages or search, so it does not "guide" the user as the request asks.
- Onboarding: the "Passer" button calls the same `finish()` as "Terminer", and `finish()` runs `importer.commit()`. Check that skipping does not import unreviewed text.
- Roadmap `render()` rebuilds the whole DOM on every vote; draft text is saved and restored by hand.
- Roadmap vote button is `disabled` for done ideas, and the message is only in `aria-label`, not visible.
- Project progress is computed at build time (`roadmap.json`); it is not live.
- Roadmap tabs use `<a href>` with `role="tab"`, which is an odd mix of link and tab semantics.

## 4) Design tokens seen

- Font: `Lexend` (Google Fonts, weights 300 to 700), fallback system stack. Source: `components/shared/tokens.css` `--tp-font`.
- Light: `--tp-bg #ffffff`, `--tp-surface #ffffff`, `--tp-surface-subtle #f1f2f4`, `--tp-text #172b4d`, `--tp-text-subtle #44546f`, `--tp-text-muted #56637a`, `--tp-border #091e4224`, `--tp-border-strong #091e424f`, `--tp-primary #0c66e4`, `--tp-primary-hover #0055cc`.
- Dark: `--tp-text #f7f8f9`, `--tp-text-muted #a3b0bf`, `--tp-border rgba(255,255,255,.12)`, `--tp-primary #579dff`, `--tp-primary-hover #85b8ff`.
- Status colours (`about-page.css`): ok `#22a06b`, warn `#cf9f02`, down `#e2483d`. Roadmap: done bar `#2e9d5b`, progress pill `#fff1d6` / `#8a5a00`.
- 404 local vars: `--bg #f3f6fa`, `--card #fff`, `--line #091e4224`, dark `--bg #1d2125`, `--card #22272b`.
- Radii: roadmap cards 12 px, vote button 10 px, inputs and buttons 8 px, chips and pills 999 px; 404 card 20 px, buttons 12 px; docs code 5 px, pre 10 px.
- Widths: roadmap 760 px, About 760 px, 404 380 px, docs 780 px. Breakpoints 480, 640, 720 px.
- Spacing: About status grid `8px 150px minmax(0,1fr) 84px 64px`; changelog date column 132 px; gap 10 to 16 px.

## 5) Port to React

- `RoadmapPage({ tab, status, sort })` with URL state via TanStack Router search params (or React Router `useSearchParams`). State: `tab`, `status`, `sort`.
- `useIdeas()` (TanStack Query): key `['roadmap','ideas']`; `useVote()` mutation with optimistic update and rollback; `useSuggestIdea()`.
- `IdeaList`, `IdeaRow({ idea, onVote })`, `VoteButton({ votes, voted, closed })`, `StatusPill({ status })`, `StatusChips({ counts, value, onChange })`, `SortToggle`.
- `ProjectList({ projects })` with `ProgressBar({ percent, label })`.
- `SuggestForm` with local draft state (Zustand or form state) so text survives re-render.
- `voterId()` helper (localStorage, validated) as a hook `useVoterId()`.
- Status: `useServiceStatus()` (TanStack Query, `refetchInterval` 60 s, `staleTime` 60 s), `StatusVerdict({ report })`, `ServiceRow({ entry })`, `ConnectionFacts`, `VersionFacts`.
- 404: `NotFound` with a route suggestion list (from the router's route tree) and `useSession()` check; do not hide content while checking.
- Onboarding: `OnboardingWizard` with `steps` config, `?step=` via search params, `Stepper`, `StepFooter`, `save` queue (single `useMutation` or serial queue), `finish()` separated from `skip()`.
- Docs: `DocsLayout`, `DocsNav` (`aria-current` via router link), `DocsArticle`.
- Worker side (Hono): `GET /roadmap/api/ideas`, `POST /roadmap/api/ideas`, `POST /roadmap/api/ideas/:id/vote`; keep the `sameSite` Origin check and `x-voter` validation; `GET /app/api/status` with a 60 s cache and the `SERVICES` table; Zod schemas for `{title, body}` (3 to 120, 0 to 600) and the status response.

## 6) Variants worth offering

1. **Roadmap: kanban by status.** Columns Idée, Prévu, En cours, Terminé, cards carry votes. Replaces the current filter-chip list.
2. **Roadmap: ranked list with progress rail.** Current vote rows plus a timeline bar per project.
3. **Status: verdict strip.** One large coloured line at top, grouped grid below, sparkline of latency (no history exists today).
4. **404: guided.** Keeps the sign-in button and adds search and 3 to 5 suggested pages from the route tree.
5. **Onboarding: single scroll form.** Same six sections as one page with a progress bar instead of a stepper.
