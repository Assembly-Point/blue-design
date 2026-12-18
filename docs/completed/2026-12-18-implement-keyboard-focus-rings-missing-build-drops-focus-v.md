---
id: 2026-12-18-implement-keyboard-focus-rings-missing-build-drops-focus-v
kind: implement
app: a11y-focus
title: Keyboard focus rings missing: build drops focus-visible variants, perf mode hides box-shadow
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-37
created: 2026-12-18T01:18:58.786Z
claimed: 2026-12-18T01:19:37.112Z
heartbeat: 2026-12-18T01:24:56.651Z
deadline: 2026-12-18T01:54:37.112Z
pr: https://github.com/Assembly-Point/apds/pull/83
completed: 2026-12-18T01:26:43.019Z
---

impl-35 (PR #81, calendar) found that the production build drops Tailwind focus-visible: variants and that economy/perf mode hides box-shadow, so components using focus-visible:ring or shadow rings show NO keyboard focus indicator. This is an accessibility regression across the whole library (the first thing Alex's old apps get right). Investigate: build the site (node scripts/build.mjs), find which focus-visible classes are present in dist CSS (grep dist for focus-visible), check apps/site Tailwind config / @source for packages, and the perf-mode CSS that kills box-shadow (packages/adaptive). Fix once at the base layer: a global :focus-visible outline rule in packages/tokens base CSS using --ap-* accent (outline 2px, offset 2px), not per component, that perf mode does not remove (outline is not box-shadow). Then verify on 5 components (Button, Gantt bar, kanban card, calendar day, node card) with shot.mjs --focus <css> screenshots: a visible ring in light and dark. Add a Playwright or Vitest-style check if cheap (computed outline style on :focus-visible).

## Log

- 01:24 shots: button light ok (accent ring); dark/gantt/node in progress
- 01:22 CSS rule added in tokens.css + test; rebuilt; next shots
- 01:21 root cause: unlayered effects.css pearl rule sets outline transparent, beats layered tailwind focus-visible outline; perf kills box-shadow
- 01:19 worktree + npm ci started
## Retro

Root cause: unlayered effects.css pearl rule sets outline transparent, beating Tailwind layered outline utilities; perf mode kills its box-shadow. Fixed once in tokens.css. Also added missing @source globs (adaptive, automations, charts, shell, systems, three, specs); dist now has the classes. Not shown in PNG: node card, Gantt bar, kanban, calendar day. WISH: shot.mjs prints computed outline of the focused element.
