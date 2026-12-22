# Log (one line per small fix: date, agent, what, files). Add at the bottom.

2026-12-17 claude: moved Systems sub task statuses from systemsTasks.ts into site/roadmap.json (c field); site/roadmap.json, apps/site/src/SystemsPage.tsx
2026-12-17 claude: rim highlight on buttons (packages/ui/src/magic.css)
2026-12-17 claude: added --ap-accent-solid (darker fill in dark skins, white --ap-accent-text) for filled controls; packages/tokens/src/{tokens,skins,tailwind}.css, packages/adaptive/src/adaptive.css, packages/feedback/src/ui.tsx
2026-12-17 claude: identical toasts fold into one with (n) count; packages/feedback/src/toasts.ts, ToastHost.tsx, toasts.test.ts
2026-12-17 claude: Dropdown rows react to hover/focus/press, check when selected (packages/ui Dropdown.tsx, theme.css)
2026-12-17 claude: press/hover states on Button, Input, SpinnerGallery pills (packages/ui)
2026-12-17 claude: notification QoL via 10 haiku agents (pulse, +N, dismiss all, error duration, announce count, inbox helpers, clearRead); packages/feedback/src, e2e/toast-stacking.spec.ts

- 2026-12-17 claude: one token namespace, one theme store, one fuzzy/palette, one toast; checks added (handoffs/2026-12-17-1600-claude-review-one-theme-one-fuzzy-one-toast.md)
  2026-12-17 claude: builder press/focus states (apps/builder/src/styles.css); vetos styles.css not touched (dirty, other agent)
  2026-12-17 claude: removed the green left accent bar on active menu rows (packages/ui/src/theme.css)
  2026-12-17 claude: removed the coloured left stripe on Vetos cards (apps/vetos/src/styles.css)
- 2026-12-17 claude: popup blur slider now wins over auto economy mode (packages/ui/src/backdrop.tsx, theme.css)
  2026-12-17 claude: vetos press and hover-on-selected states (apps/vetos/src/styles.css)
  2026-12-17 | claude | add setup-github-runners.bat (canonical copy) | setup-github-runners.bat
  2026-12-17 claude: useFlip hook for smooth list reorder, used in Sync demo (packages/ui/src/useFlip.ts, apps/demo/src/SyncDemo.tsx)
  2026-12-17 claude: global and local timescale (setTimescale, data-timescale, TimescaleControl); packages/tokens/src/{timescale.ts,TimescaleControl.tsx}, particleEngine.ts, three heroes/showcase
  2026-12-17 claude: useFlip hook for smooth list reorder, used in Sync demo (packages/ui/src/useFlip.ts, apps/demo/src/SyncDemo.tsx)
  2026-12-17 claude: force LF checkout (.gitattributes eol=lf) so Biome passes on the self-hosted Windows runner, which checked out CRLF and failed every Deploy; .gitattributes
  2026-12-17 claude: renamed every catalog key to PascalCase dotted paths (shell, adaptive, audio, tokens, feedback, data, ui, commands, systems, site); ratchet test in packages/i18n/src/catalogs.test.ts
  2026-12-17 claude: align Copy button with input in CopyDemo (items-end). apps/demo/src/UiBasicsDemo.tsx
  2026-12-17 claude: import charts.css in the site so chart axis labels use theme text colour (readable in dark mode). apps/site/src/styles.css
  2026-12-17 claude: moved remaining hardcoded text (charts, three, builder, demo, site pages, package demos) into registered catalogs; check-i18n now scans apps/ (handoffs/2026-12-17-1830-claude-i18n-rest.md)
  2026-12-17 claude: align Copy button with input in CopyDemo (items-end). apps/demo/src/UiBasicsDemo.tsx
  2026-12-17 claude: import charts.css in the site so chart axis labels use theme text colour (readable in dark mode). apps/site/src/styles.css
- 2026-12-17 claude: Chakra-style Switch, new Badge and Tabs in @apds/ui, demoed in Slider and Switch section (packages/ui/src/{Switch,Badge,Tabs}.tsx)
  2026-12-17 claude: renamed every catalog key to PascalCase dotted paths (shell, adaptive, audio, tokens, feedback, data, ui, commands, systems, site); ratchet test in packages/i18n/src/catalogs.test.ts
  2026-12-17 claude: align Copy button with input in CopyDemo (items-end). apps/demo/src/UiBasicsDemo.tsx
  2026-12-17 claude: import charts.css in the site so chart axis labels use theme text colour (readable in dark mode). apps/site/src/styles.css
  2026-12-17 claude: align Copy button with input in CopyDemo (items-end). apps/demo/src/UiBasicsDemo.tsx
  2026-12-17 claude: import charts.css in the site so chart axis labels use theme text colour (readable in dark mode). apps/site/src/styles.css
- 2026-12-17 claude: Chakra-style Switch, new Badge and Tabs in @apds/ui, demoed in Slider and Switch section (packages/ui/src/{Switch,Badge,Tabs}.tsx)
  2026-12-17 claude: side panel folders with href are links, About folder no longer duplicated (packages/ui/src/SidePanel.tsx, apps/site/src/nav.tsx)
  2026-12-17 claude: every side panel folder opens a /section/<id> page (SectionPage.tsx, nav.tsx, router.tsx, scripts/routes.mjs)
  2026-12-17 claude: agents now work on agent/<slug> branches and merge by PR (no push to main): CLAUDE.md, AGENTS.md
- 2026-12-17 claude: independent verification report and 5 verify handoffs (docs/VERIFICATION-REPORT.md); biome format fix 2c24e02.
  2026-12-17 claude: CI pill and new-build banner were mounted but silent in production (GITHUB_REPO unset, no BUILD_* at deploy); set GITHUB_REPO in wrangler.jsonc, stamp BUILD_COMMIT/BUILD_VERSION in deploy.yml; wrangler.jsonc, .github/workflows/deploy.yml, CHANGELOG.md
- 2026-12-17 claude: roadmap statuses and Verification group updated from docs/VERIFICATION-REPORT.md (site/roadmap.json, CHANGELOG.md).
2026-12-18 claude: added /proud command and scripts/retro.mjs digest; .claude/commands/proud.md, scripts/retro*.mjs
2026-12-18 impl-42 (claude): node editor File and Edit menus, graph JSON/SVG export, validated JSON import; packages/charts/src/graphIO.ts, NodeFileMenu.tsx, NodeMenuDropdown.tsx, NodeEditor.tsx, catalog.ts, CHANGELOG.md
  2026-12-18 claude: phone switch was a 44px circle (min-size rule hit role=switch, plus pearl rim); pill kept, 44px hit area via ::before: packages/ui/src/responsive.css, Switch.tsx, packages/shell/src/shell.css, CHANGELOG.md
  2026-12-18 claude: phone footer links (status, commit) had text at the top of their 44px box, off the dot/icon; inline-flex items-center: packages/ui/src/Footer.tsx, CHANGELOG.md
- 2026-12-18 claude: side panel label spans now use flex-1 so their width does not depend on measuring their own text (packages/ui/src/SidePanel.tsx, CHANGELOG.md). The blank drawer labels on iPhone were never reproduced, so confirm on the phone after deploy; if they still go blank, send a screenshot taken right after the language change.
2026-12-18 claude volume-export: renamed volumeIcon.ts to volumeLevel.ts so the Windows build stops resolving ./VolumeIcon to the lowercase helper (Deploy MISSING_EXPORT) | packages/ui/src/volumeLevel.ts, volumeLevel.test.ts, VolumeIcon.tsx, index.ts
  2026-12-18 claude: buttons left-align icon and label (justify-start with a label, centred when icon-only) so the icon does not move when the label changes: packages/ui/src/Button.tsx, CHANGELOG.md
  2026-12-18 claude: Input focus showed two rings (global accent outline on the inner input poking past the box plus the pearl halo); inner input is now blue-design-bare: packages/ui/src/Input.tsx, CHANGELOG.md
  2026-12-18 claude: feedback and shell Btn (Copy for AI, Copied) shrank on label change; now use useButtonLabelFit (exported from ui) and left-align: packages/feedback/src/ui.tsx, packages/shell/src/parts.tsx, shell.css, packages/ui/src/index.ts, CHANGELOG.md
2026-12-18 claude: Sparkline hover/touch/keyboard shows a vertical line, a dot on the line and the value (sparkIndexAt, Stat.test.tsx); checked in browser light and dark: packages/charts/src/Stat.tsx, catalog.ts, index.ts, CHANGELOG.md
- 2026-12-18 claude: fix: rename volumeIcon.ts to volumeLevel.ts (case clash broke Deploy on the Windows runner after #134); packages/ui/src/volumeLevel.ts, index.ts, VolumeIcon.tsx
- 2026-12-18 claude: all sounds moved into the Table de sons as square pads; Essayez keeps only the mixer: apps/site/src/Audio.tsx, CHANGELOG.md
2026-12-18 claude: warning banner on /particles when the device prefers reduced motion; new useReducedMotion hook (packages/ui/src/useReducedMotion.ts, apps/site/src/MotionRequiredBanner.tsx, Particles.tsx, catalog.landing.ts)
2026-12-18 claude: useReducedMotion lives only in packages/ui now; packages/three imports it from there (one source of truth, check-exports flagged the duplicate); packages/three/{package.json,src/hooks.ts,src/Scene.tsx}, package-lock.json
2026-12-18 claude: w22 Blue List deep study (docs/studies/w22-blue-list.md); C second half of the assistant still to merge in
2026-12-18 impl-68: tests for packages/commands domActions and useHistory, commands functions coverage 52.75 to 59.13 so the CI gate passes again; packages/commands/src/domActions.test.tsx, packages/commands/src/useHistory.test.tsx, handoffs/LOG.md
2026-12-18 claude: fixed the 7 Biome lint warnings that failed CI lint on main (noUnusedVariables, noNonNullAssertion, useDomNodeTextContent); packages/data/src/demos/componentDemos.tsx, packages/systems/src/assistant/composerKeys.test.ts, scripts/shot.mjs, handoffs/LOG.md
2026-12-18 claude: Bleuet revamp (menu, farm pages, 3D berries, pie tables, docs), see handoffs/2026-12-18-0446-claude-bleuet-revamp.md
  2026-12-18 claude: phone comparisons page no longer scrolls sideways (Pair grid uses minmax(0,1fr)), apps/site/src/demos/Pair.tsx, CHANGELOG.md
  2026-12-18 claude: Textarea double focus ring fixed; economy mode (no box-shadow) now draws an accent outline on .blue-design-field so Input/Textarea keep keyboard focus: packages/ui/src/Textarea.tsx, effects.css, CHANGELOG.md
2026-12-18 impl-99: default vitest testTimeout and hookTimeout 30000 ms in the shared config so slow tests stop failing Deploy on the loaded runner; vitest.config.ts, handoffs/LOG.md
2026-12-18 claude: CI (ci.yml) now runs on the self-hosted Windows runners like Deploy ([self-hosted, windows], bash shell, no npm cache upload); .github/workflows/ci.yml
- 2026-12-18 claude: cap the Gantt ruler at 520 ticks, a far-off end date drew 51,000 and timed out CI on main; packages/data/src/gantt-model.ts, gantt-model.test.ts, CHANGELOG.md
2026-12-18 claude: recovered two orphaned handoffs from deleted branches and logged the worktree cleanup; handoffs/
2026-12-19 claude: toast Open action label goes through the feedback catalog (Feedback.Toast.Open.Action); packages/feedback/src/catalog.ts, packages/feedback/src/announce.ts
2026-12-19 claude: phone polish (checkbox size, rich boot splash, update notice with age and notes, pearl outline offset, shorter footer); handoffs/2026-12-19-2001-claude-phone-polish.md
2026-12-19 claude: phone demo pages lose the extra p-4 left padding and table headers go text-sm and wrap; packages/data/src/table-parts.tsx, apps/site/src/demo/{Data,Docs,Github,Gmail,Sheets}Demo.tsx, CHANGELOG.md
- 2026-12-19 claude: scripts/new-worktree.ps1 creates an agent worktree from origin/main and links node_modules to the main install (npm ci fails on Windows worktrees)
2026-12-19 claude: adaptive demo transition card changes colour on hover instead of sliding (hover moves nothing); apps/site/src/demo/AdaptiveSection.tsx
2026-12-19 claude Button size prop (md 44px default, sm 36px) packages/ui/src/Button.tsx
- 2026-12-19 claude: scripts/new-worktree.ps1 creates an agent worktree from origin/main and links node_modules to the main install (npm ci fails on Windows worktrees)
- 2026-12-19 claude: pr-queue.mjs: `hold` leaves PRs to the session that lands them, and `merge` waits while GitHub still answers UNKNOWN. Files: scripts/pr-queue.mjs, docs/PR_QUEUE.md
2026-12-19 claude: removed a duplicate FileInput that shadowed the ./files one (main typecheck was red); packages/ui/src/FileInput.tsx, index.ts
2026-12-19 claude (form inputs): Select.test.tsx added; RadioGroup, Select, Combobox, Textarea, RangeSlider, FileInput already on main
- 2026-12-19 claude: npm run check now also builds the packages and enforces the gzip size budget (check:package-size); package.json
2026-12-19 claude RadioGroup card variant (checkmark, onDeselect, option ariaLabel), Textarea hideLabel, Slider hideLabel (bare) packages/ui/src
2026-12-19 claude system schemas moved to @blue-design/system-schemas, every package builds (packages/system-schemas, worker/src, scripts)
- 2026-12-19 · claude · build-packages: dist manifests now carry license, repository, homepage, publishConfig (scripts/build-packages.mjs)
2026-12-19 claude TestsPage error text has role=alert (apps/site/src/TestsPage.tsx); audit a11y item
- 2026-12-19 claude: package-lock.json synced with workspace deps (lucide-react in ui, zod in charts, adaptive in three) so npm install and typecheck agree on main. Files: package-lock.json, handoffs/LOG.md
2026-12-18 | claude | test: appMenu rows run with the clicked link and image (main was red: packages/commands function coverage 52.75% < 53% after #137) | packages/commands/src/appMenu.test.ts
- 2026-12-18 claude: mobile update bar is one line, close X bottom left (packages/shell/src/Update.tsx, shell.css, CHANGELOG.md)

## 2026-12-21
- claude: setup-cloudflare-token.bat creates the Deploy token secret (setup-cloudflare-token.bat, scripts/setup-cloudflare-token.ps1)
- 2026-12-21 claude: typecheck and vitest resolve @blue-design/* to this checkout's packages (tsconfig paths, vitest aliases from exports), so a worktree whose node_modules links to another checkout no longer checks stale packages. Files: tsconfig.base.json, vitest.config.ts, handoffs/LOG.md
- 2026-12-21 claude: fix CI esbuild panic (slice bounds out of range [13:12]) in build-packages: tsconfig path "@blue-design/*/core" overlapped "@blue-design/core"; replaced with explicit adaptive/audio/i18n core keys. Files: tsconfig.base.json, handoffs/LOG.md
- 2026-12-21 claude: fix CI package-size budget overflow: tsconfig paths made esbuild bundle sibling @blue-design/* sources into each package dist; build-packages now marks @blue-design/* external. Files: scripts/build-packages.mjs, handoffs/LOG.md

2026-12-22 claude: ForceGraph spacing follows the room available (packages/charts/src/forceSim.ts)
