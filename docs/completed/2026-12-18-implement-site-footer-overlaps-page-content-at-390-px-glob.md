---
id: 2026-12-18-implement-site-footer-overlaps-page-content-at-390-px-glob
kind: implement
app: site-layout
title: Site footer overlaps page content at 390 px (global fix)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-25
created: 2026-12-18T00:38:44.149Z
claimed: 2026-12-18T00:39:04.218Z
heartbeat: 2026-12-18T00:41:48.969Z
deadline: 2026-12-18T01:09:04.218Z
pr: https://github.com/Assembly-Point/apds/pull/70
completed: 2026-12-18T00:43:36.128Z
---

Three scouts and two implementers saw the site footer / status bar overlap the bottom of the page content at phone widths (queue list in the 390 dark shot, node editor canvas, Gantt). Find the cause in apps/site/src/Layout.tsx and the footer component (packages/shell?), fix it once so content gets bottom padding equal to the footer height (or the footer stops being fixed on phones), on every page including /design/demo/data, /design/demo/graph, /design/demo/pager. No per-page hacks. Acceptance: shot.mjs at 390x800, light and dark, of those three routes scrolled to the bottom (use --full or scroll) shows the last content fully above the footer; add a Playwright or Vitest check if cheap. Also check the bottom tab bar if one exists (#34 phone work) so they do not stack.

## Log

## Retro

Would have checked the scroll container first (main, not window); shot.mjs lacks a scroll-to-bottom option, so add one. WISH: shot.mjs --scroll-bottom flag.
