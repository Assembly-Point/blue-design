---
id: 2026-12-17-implement-table-view-tabs-with-url-state
kind: implement
app: ui
title: Table view tabs with URL state
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-78
created: 2026-12-17T23:27:07.412Z
claimed: 2026-12-18T04:41:18.359Z
heartbeat: 2026-12-18T04:52:51.979Z
deadline: 2026-12-18T05:11:18.359Z
pr: https://github.com/Assembly-Point/apds/pull/172
completed: 2026-12-18T04:53:25.405Z
---

# Table view tabs with URL state
Reference: storage `apps/web/src/features/inventory/ViewTabs.tsx` (ViewTabs, editViewOf(route)), tests in ViewTabs.test.ts.
APDS: no equivalent in apps/site demo; base on packages/shell or packages/ui tabs.
Change: add a ViewTabs component in packages/ui (or packages/data) with arrow-key navigation, aria-selected, and the active view written to the URL (?view=) so a link restores it.
Acceptance: test that arrow keys move selection and that the view param round-trips from the URL; screenshot of the tabs at 390 px in tmp/.

## Log

- 04:52 proof shots look right; writing changelog, handoff, commit
- 04:52 threshold 70 so tab 2 has rows; rebuilding and shooting
- 04:51 proof shots: kitchen route /design/app/kitchen, 404s debugging
- 04:45 demo wired in PieTables; running biome, layers, tsc
- 04:44 unit tests pass (6); finding demo host for proof
- 04:43 wrote view-tabs.ts and ViewTabs.tsx; writing tests
- 04:42 read LineTabs and DataTable; planning view-tabs.ts + ViewTabs in packages/data
- 04:42 worktree and deps ready; reading PR 163 and shell tabs
- 04:42 worktree
## Retro

Check the demo route and default locale in the first minute (two shot runs failed on them). WISH: shot.mjs --wait-text on a real label, and a route list in the role doc (demo lives at /design/app/kitchen).
