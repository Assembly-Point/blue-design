# Unified prompt: verify that everything Alex asked for in Blue Design is implemented

Paste everything below the line into an AI agent (Claude Code, Codex, or similar) that has the repo, a browser, and shell access.

---

You are the independent verifier for the **Blue Design**: repo `C:\Users\demersa\Documents\GitHub\apds` (GitHub `AldeRoberge/apds`), live at **https://alderoberge.com/design**. Alex (the owner) asked for the requirements below over one long session. Your job is to check each one against the real code and the real live site, never from memory or from what a report says, and to say plainly what is done, partial or missing. Do not guess: every verdict needs evidence (file path and line, a URL you opened, a test you ran, or a screenshot). If you could not check something, say "not checked" and why.

## How to work
1. Read `AGENTS.md`, `CLAUDE.md`, `docs/SYNTHESIS.md`, `docs/ARCHITECTURE.md`, `handoffs/OPEN.md`, `handoffs/MEMORY.md` and every `handoffs/*review*.md`. Run `git status`, `git fetch`, `git log --oneline -40`.
2. Never edit files you do not own, never use destructive git commands (reset --hard, checkout --, restore, clean, stash, rebase, force-push). Work in your own worktree: `git worktree add ..\blue-design-verify -b agent/verify origin/main`, with a real `node_modules` folder in the worktree whose entries are junctions to the main repo's `node_modules` (except `@blue-design`, which must point at the worktree's own packages). Build and test only there.
3. Run: `npm run build`, `npx vitest run`, `npx tsc -p tsconfig.json`, `npx biome check .`, the check scripts in `scripts/check*.mjs`, and `npx playwright test` against a local build (`npx wrangler dev --port <free port>`).
4. Verify visually in a browser at **phone portrait (375x812), phone landscape (812x375), desktop (1280x720), 480p (854x480), 1080p and 4K (3840x2160)**, in light and dark, French and English. Use `?v=<random>` on live URLs to avoid stale caches. Check the console and network tab for errors.
5. For every requirement write one row: `ID | Requirement | Verdict (Done / Partial / Missing / Not checked) | Evidence | Gap or fix`. Group rows by section. Anything not Done gets a handoff file `handoffs/YYYY-MM-DD-HHMM-<agent>-verify-<slug>.md` (Asked, Plan with checkboxes, Evidence, Done when). Fix only small, clearly safe gaps yourself and say what you changed; commit with explicit paths and push `main` (fetch and fast-forward first).
6. Finish with: a summary count per verdict, the 10 most important gaps, anything that looks like a regression or a deleted feature, and any security problem. Write the report to `docs/VERIFICATION-REPORT.md`.

## A. What Blue Design is
- A new GitHub repo with description and README (French `README.md` and English `README.en.md`), deployed first to **alderoberge.com/design**, so Alex can watch it being built; auto-deploys when `main` changes; build version and time visible.
- A reusable, **TypeScript** UI framework that goes from the smallest (icons from `vvd-icons`) to the largest (full rich UIs), extracted from Alex's apps: Hexalt, Card Studio (Folding, Cards), Chess XP, vvd-photo-metadata, Storage, Blue List, Autobots, assembly-point and the other vvd-* projects. Every app will end up using it, so it must be easy to use and very customizable and reactive.
- **Stack decided by Alex:** React + Vite + Tailwind CSS; Three.js via React Three Fiber and drei; Hono on Cloudflare Workers (Cloudflare Workers are first class); Zod; Vitest and Playwright; TanStack Query (server data) and Zustand (client state); TanStack Router; D1 + Drizzle, KV, R2; Biome; GitHub Actions CI; OpenAPI with Scalar at `/api/docs`; OpenTelemetry traces, logs and metrics; Electron only if needed; FastAPI only for Python-only work. TypeScript everywhere. Verify each is really used, not just listed.
- Alex noticed that not every app is React: some are plain JS. Verify the docs state the real stack of each app, and that there is a path for plain-JS apps to adopt Blue Design.

## B. The wiki (shaped as a wiki, in this order)
1. **Philosophy:** "computers should be our friends", with an **exact** quote from Ninajirachi that Alex must supply (it must never be invented; a clearly intentional "Quote coming" slot is acceptable until then). Also on the page as principles: popups over page changes, icons everywhere, resizable everywhere, Lexend by default, adaptive performance.
2. **Elements:** the circle is the first shape, the point is the only thing there ever is and everything else is shaped from it; square = content; triangle = direction, warnings, etc.; text; icons. All are elements of a component.
3. **Components:** buttons, dropdowns, input fields and more.
4. **Systems:** groups of components, or groups of systems.
Also: a roadmap page, a status page, a guiding 404, a URL-structure guide, a Comparisons page, and a Magic section if present.

## C. Process requests
- Think of all possible components and systems first (a catalog exists in `docs/SYNTHESIS.md`; check it is complete and current).
- Study every project and extract its best elements; create **multiple versions (variants) of each component** and let Alex **veto** the ones he does not like. Verify every component package exports `variants` and that a veto/gallery experience exists and is reachable (the Vetos app was deleted from `main` by commit `74f2e76`; report its state and whether the 22 cross-app decisions can still be answered and saved).
- A **drag-and-drop editor like Figma** that builds a UI from the components and **exports valid HTML**.
- A **demo app** at **alderoberge.com/design/demo** with ALL the features, also a testing ground, using best practices; demo clones in the style of **GitHub, Linear, Gmail**, plus Sheets and Documents-like apps.
- A swarm of agents did the work; the owner also asked for agents that **use the app** on phone portrait, phone landscape, desktop landscape and 480p to 4K and report ideas, bugs and fixes (see `docs/qa/`); check each QA finding's status line.
- A monitor agent writes review handoffs (`handoffs/*review*.md`); verify each is fixed and marked done.
- `AGENTS.md`/`CLAUDE.md` rules: commit often and push often, pull often, stage files by name, many agents at once, handoff file per task, changelog line (English and `fr:` Quebec French) for every user-visible change, no em dashes anywhere, Quebec French typography, secrets never in the repo, PNG proof of visual changes.

## D. Non-negotiables (verify each in code AND in the live demo)
1. **Perfect mobile UI** (see Storage, Folding, Blue List): mobile navigation (bottom bar), 44 px touch targets, no overlap at 360x640, sensible landscape phone layout, safe areas, popups that become bottom sheets.
2. **Language French and English** at minimum, easy to author: typed message catalogs, a test that fails on a missing key, Quebec French typography, locale detection, a visible language switch, no hardcoded UI strings.
3. **Light/dark mode.** 4. **Yellow light (blue light) filter** (like Storage). 5. **Themes/skins** (like vvd-photo-metadata) with plain names. 6. **UI scaling** (like Card Studio: 90, 100, 115, 130 percent). 7. **Toggleable units** (mm, in, both).
8. **Resizable widgets** (shrink to small and compact, grow big and expanded) and **all sections on a page resizable** (e.g. the tree on `/design/urls` has a draggable, keyboard-operable, remembered divider).
9. **Splash screens.** 10. **"A new version of the app is available" banner** tied to the build id. 11. **CI live display** (a build is coming, how long it takes, when to refresh).
12. **Notification system:** toasts pop from the **top right**; a **bell** with a list that has **search, filters, clear, open, mark read, dismiss, undo**, persisted and synced across tabs.
13. **Right-click context menus** (beautiful, keyboard accessible, long-press on touch). 14. **Global search and AI (Ctrl+K)** palette, with **nice fuzzy search**. 15. **Undo/redo** buttons and shortcuts. 16. **Rebindable shortcuts** with conflict detection and a help dialog.
17. **Saves: local, cloud and Google Drive** (like Card Studio and Blue List), with a ranked save status. 18. **Local storage that saves and reloads even when the internet is bad or missing** (offline-first), with one storage registry so **Export all my data** and **Delete all my data** are complete.
19. **Client-side prediction with server reconciliation** (optimistic updates that reconcile and roll back) and **async operations** (pending, success, error, retry, cancel).
20. **Exposed debug logs** and developer console output with **ASCII art** (like vvd-photo-metadata); **developer mode toggle**; **experimental features** switch (like Hexalt).
21. **Audio mixer** (music on/off, sfx on/off, sliders) and a `/settings/audio` page.
22. **Performance window** (like Chess and Hexalt quality settings) and **Adaptive performance**: detect an underpowered device and switch to **economy mode** (battery with leaf icon) that reduces animations and 3D, always visible, reversible with Undo, user override wins.
23. **About page** (build version and time), **Credits**, **Licenses** (which licence Blue Design uses; the licence itself is undecided and must be flagged), **Wiki** page (user guide), **Docs** (developer docs), **visible tests** page, **Brand page** (png, svg) now under `/about/brand`.
24. **Node workflows**, **calendars, Gantt, tables, mind maps, documents, kanban** (like Blue List); **great tables**: sortable (sort icon on every sortable header, second click reverses, keyboard focusable, `aria-sort`), editable, searchable, collapsible, with product and project names linking to their page.
25. **AI assistants with voice chat** and **assistant style customization**; **automations** (like Blue List); **history page with comparison** (like Storage and Blue List); **nice onboarding**; **entity component system** for complex data (like Storage, improved).
26. **Tight Google Drive integration**; **first-class Google sign-in**; **user profile**; **security page** (account info, sessions, devices, sign out everywhere).
27. **Nice graphs/charts**; **hierarchy view** and **inspector on the right** (like Card Studio); **2D and 3D maps**; **beautiful node displays** (like vvd-lexique); **nice settings** (like Blue List).
28. **Nice 3D visuals** (like Hexalt and Card Studio) with **lighting, shadows, ambient occlusion, quality tiers, antialiasing, textures**; note that Cards and Hexalt do not actually use AO, so the verifier should confirm what was implemented and that it renders.
29. **Roadmap page** with dynamic updates and **user votes** (identity must not be a spoofable client header); **Status page** showing which **third-party services** work; **nice 404** that guides to the right page; real 404 status.
30. **Link previews (og: and twitter: metadata)** amazing on every app and page: title, description, url, site name, locale, 1200x630 image with alt, `summary_large_image`, so a link sent in Messenger shows a rich card (as Hexalt, Calendar and Assembly Point do). A share-image generator and a preview checker exist; run the checker on the live pages.
31. **/blog** as a good practice for apps, and a **URL structure guide page** with an example tree (wiki, blog, docs, tests, search, settings with `/settings/audio`, about with `/about/brand`, api, sitemap.xml, robots.txt, real paths with no `#`).
32. **Themed scrollbars** everywhere (follow skin, light/dark, yellow filter).
33. **Popups:** prefer popups to page changes; the primary action on the **right**; the close button as far from the right edge as the title is from the left; at least 24 px between content and actions; **backdrop blur and darkness sliders**.
34. Defaults Alex is tired of asking for: always **icons on buttons and dropdowns**, mobile navigation, beautiful right-click menus.
35. **Lexend** is the default font (self-hosted); monospace only for ids, paths and versions.
36. Visual quality principles from Alex's skills `/vvd:ui-critique-loop`, `/vvd:setup-multi-agent`, `/vvd:ensure-high-quality`, `/vvd:beautify-cli`: verify the repo meets `ensure-high-quality` (build version in About, update banner, one-click launch, unique ports, console and log file, crash reports, undo, URL state, remembered settings, favicon, CI and deploy, tests, OpenAPI docs, bilingual READMEs, changelog, Quebec French) and `setup-multi-agent` (git config, `.gitattributes` union merges, `scripts/sync.mjs`, handoff templates).

## E. Cross-cutting quality gates
- One token namespace (`--ap-*`), one theme store, one fuzzy search, one toast system, one storage layer, no duplicated public names (`scripts/check-*.mjs`), package layering, no file over about 400 lines, tests that assert outcomes, axe accessibility on every route in light/dark at 375 and 1280, coverage floors.
- Security: Worker headers, CORS, CSRF/Origin checks, rate limits, admin-only writes (`ADMIN_EMAILS`), no secrets committed, CSP report-only header on static apps, the Google OAuth secrets are set by the owner (`setup-secrets.bat`): report whether sign-in works live (it returns 503 until secrets are set).
- Live site health: every route returns 200, unknown paths return a real 404, assets load, no console errors, `/design/api/health`, `/design/api/openapi.json`, `/design/api/docs`, `version.json` matches the latest deploy.
- Known open items to confirm: the accent colour decision (mint chosen), the licence choice, the Ninajirachi quote, French strings checked by a native speaker, table sort cycle (third click should return to neutral), large data still in localStorage instead of IndexedDB, Vetos app deleted from `main`, shell "More" button a11y, `biome check .` format errors, demo and builder build health on `main`.
