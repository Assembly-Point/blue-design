---
id: 2026-12-17-implement-gantt-sections-sort-filter-subtasks
kind: implement
app: gantt
title: Gantt: sections, sort, filter, subtasks
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-60
created: 2026-12-17T23:14:04.822Z
claimed: 2026-12-18T02:59:42.820Z
heartbeat: 2026-12-18T03:08:45.579Z
deadline: 2026-12-18T03:29:42.820Z
pr: https://github.com/Assembly-Point/apds/pull/126
completed: 2026-12-18T03:09:16.931Z
---

Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\gantt\gantt-filters.js`, `gantt-model-section.js`, `gantt-model-sort.js`, `gantt-ui-subtask.js`.

Capability: group tasks into sections (collapsible header rows), sort by start, end or title, filter by text and tone, and show subtasks indented under their parent with their own bars.

APDS files to change: `packages/data/src/gantt-model.ts` (pure `groupSections(tasks)`, `sortTasks(tasks, key)`, `filterTasks(tasks, query)` and a `parent` field on `GanttTask`), `packages/data/src/Gantt.tsx` (render section headers and indented rows), tests in `gantt-model.test.ts`.

Acceptance:
- Unit tests assert outcomes: section order, stable sort, filter keeps a parent when a child matches.
- Section header toggles open and closed with Enter and Space, has aria-expanded.
- No hardcoded strings; `Data.Gantt.*` keys in fr and en.
- Hover changes colour only.

## Log

- 03:08 rebased on origin/main (occupancy merged), PR opened, rebuilding for proof
- 03:07 proof PNGs looked at; running checks, then commit/PR
- 03:06 build + shots taken
- 03:04 demo data + tsc running
- 03:04 tests green; biome, demo data, changelog next
- 03:03 gantt-sections + Gantt.tsx rows + filters written; testing
- 03:01 wrote gantt-sections.ts model
- 03:01 read gantt files, writing gantt-sections.ts
- 02:59 worktree made, npm ci started
## Retro

Would split Gantt.tsx first (already over 400 lines) and rebase before writing the JSX, since main added the occupancy strip. WISH: a rebase helper that lists conflicting hunks with their upstream diff. Note: I ran git checkout on my own CHANGELOG edit to undo a misplaced line (not a shared file).
