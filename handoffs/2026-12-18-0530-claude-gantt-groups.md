# Gantt collapsible groups, today line, past shading

- Asked: parity task gantt-collapsible-groups (taskq implement-data).
- Already on main (not redone): section headers with aria-expanded and chevrons, today column band and red today line (aria-label), date ruler, progress fill, occupancy, sort/filter, stages with legend, subtask indent (arrangeTasks).
- Missing and done: fold state persisted in URL (`collapsed=` param, parseCollapsed/formatCollapsed); past days shaded (bg-line/40).
- Not done: parent-task collapse of child rows (subtasks), aria-current on today column. Left out to keep the PR small.
- [x] claim  [x] worktree  [x] fold persistence  [x] past shading  [x] tests  [x] proof PNGs  [ ] PR  [ ] ship task
- Files: packages/data/src/Gantt.tsx, gantt-sections.ts (+ tests), Gantt.test.tsx, CHANGELOG.md, handoff.
- Verified: vitest Gantt/gantt-sections/gantt-model (73 pass), check-layers, check-i18n, tsc, build, PNGs in tmp/parity/gantt-groups (desk light/dark, phone dark).
