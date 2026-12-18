---
id: 2026-12-17-implement-phone-bottom-tab-bar-with-badges
kind: implement
app: shell
title: Phone bottom tab bar with badges
priority: 1
budget_min: 30
attempts: 2
status: completed
agent: impl-61
created: 2026-12-17T23:49:06.004Z
claimed: 2026-12-18T03:02:13.587Z
heartbeat: 2026-12-18T03:04:50.312Z
deadline: 2026-12-18T03:32:13.587Z
pr: https://github.com/Assembly-Point/apds/pull/125
completed: 2026-12-18T03:07:33.410Z
---

Goal: verify and, if missing, add a mobile bottom tab bar (Home, Agents, Projects, Tasks, More with badge counts) to the APDS shell for phone widths.
Reference: autobots at --w 390 (tmp/parity/2026-12-17-scout-autobots-dashboard-vs-apds/ref-phone.png).
Files: packages/shell/src/Layout.tsx (sidebar collapses to bottom bar under the phone breakpoint), new file packages/shell/src/BottomTabs.tsx.
Acceptance: shot.mjs https://alderoberge.com/design/demo --w 390 --h 800 shows the bar; badges are text, hover changes colour only.

## Log

- 03:01 released (attempt 2): No demo route renders the shell MobileNav with badges: the /design/demo, /design/components and /design/wiki pages show the site's own bar (no badges), and the shell DemoShell (variant 'Cadre complet') is not mounted on any route I could find in 10 min. Code change exists uncommitted in C:/Users/demersa/Documents/GitHub/apds-phone-bottom-tab-bar (Nav.tsx NavBadge, shell.css badges, componentDemos navItems badges, CHANGELOG line). Checks passed: biome, check-layers, tsc, vitest packages/shell, build. Next: mount DemoShell on a route in scripts/routes.mjs or add badges to a demo page, then shot 390/1280 light/dark.
- 02:59 build+vitest ok; serving on 4793 for shots
- 02:58 code+css+demo done, running checks
- 02:57 read brief, reading comparison
- 01:31 released (attempt 1): no heartbeat for 10 min
## Retro

Retro: code was done by impl-58, so the time went to the proof gate. Would add the demo route first next time, and check origin/main for the rename before writing imports. Port 4801 was already held by another agent's server, so serve picked a random port; use the port serve prints. WISH: a taskq-side or shot.mjs flag to wait for a route to exist in the built dist.
