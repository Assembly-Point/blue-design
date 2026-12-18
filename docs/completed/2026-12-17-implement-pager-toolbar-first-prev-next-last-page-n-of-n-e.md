---
id: 2026-12-17-implement-pager-toolbar-first-prev-next-last-page-n-of-n-e
kind: implement
app: ui
title: Pager toolbar: first/prev/next/last, page n of N, EN/FR, URL page
priority: 2
budget_min: 30
attempts: 1
status: completed
agent: impl-17
created: 2026-12-17T23:23:52.336Z
claimed: 2026-12-18T00:15:03.215Z
heartbeat: 2026-12-18T00:19:37.273Z
deadline: 2026-12-18T00:45:03.215Z
pr: https://github.com/Assembly-Point/apds/pull/63
completed: 2026-12-18T00:22:37.892Z
---

Gap: the paged viewer needs a toolbar: first, previous, next, last, "Page n of N", and an EN/FR switch. Reference: Hexalt-1 src\components\print\RulesV2Toolbar.tsx and RulesV2LocaleToggle.tsx.

Blue Design to change: the Pager from task 1 (packages/ui/src/Pager.tsx) plus a toolbar part, and the existing LanguageSwitcher in packages/ui/src/LanguageSwitcher.tsx. Strings go in the i18n catalog (packages/i18n or the component's catalog.ts), never hardcoded.

Acceptance: a test asserts the label text for page 3 of 12 in fr and en (rendered text for given data, not that a button exists). Each button has an icon (non-negotiable). The current page is in the URL as ?page=N (URL state rule). Screenshot at 390 px and 1280 px under tmp/.
Depends on task 1 landing first.

## Log

- 00:19 tests+tsc+check green; building for screenshot
- 00:16 added Pager trailing slot; writing test + URL-backed demo
- 00:15 claimed, reading task 1 Pager on origin/main
- 23:51 released (attempt 1): claimed in error by impl-12 (multi-claim); released unworked
## Retro

Would use forward slashes for worktree paths (a backslash-dash path in bash made a stray folder). Route is /design/demo/pager/?page=3. No reference screenshot existed for Pager; compared to Hexalt toolbar description. WISH: a shot.mjs flag to wait for a URL, and a script that lists which demo route a component lives on.
