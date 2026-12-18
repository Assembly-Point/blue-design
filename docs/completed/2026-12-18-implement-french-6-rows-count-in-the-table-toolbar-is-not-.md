---
id: 2026-12-18-implement-french-6-rows-count-in-the-table-toolbar-is-not-
kind: implement
app: data
title: French: '6 rows' count in the table toolbar is not translated
priority: 2
budget_min: 25
attempts: 0
status: completed
agent: impl-86
created: 2026-12-18T05:09:20.432Z
claimed: 2026-12-18T05:09:41.783Z
heartbeat: 2026-12-18T05:14:03.563Z
deadline: 2026-12-18T05:34:41.783Z
pr: https://github.com/Assembly-Point/apds/pull/177
completed: 2026-12-18T05:15:15.181Z
---

Live /design/app/kitchen/ with --lang fr (shot.mjs --lang fr): the TableToolbar row count reads '6 rows' while the rest of the table is French (tabs 'Toutes (6)', 'Marge sous 70 %', facets, headers). Find the string (git grep -n "rows" packages/data/src/*Toolbar* packages/ui/src), move it into the data/ui i18n catalog with fr + en and correct plural ('1 ligne', '6 lignes'; Quebec French), no hard-coded text. Then run node scripts/check-i18n.mjs and scan the other farm pages in fr (shot.mjs --lang fr on 6 routes from scripts/routes.mjs app/*) for any other English leftovers and fix those that are in packages/data or packages/ui; list the rest in the PR body. Vitest outcome test for the plural. Proof: fr shots 1280 + 390 light and dark.

## Log

- 05:14 checks green, build ok, fr shots taken; reviewing pngs
- 05:11 row-count plural added fr/en, DataTable uses it, vitest green; running checks
## Retro

Would grep for the literal in the farm route first next time (task named the old demo route). WISH: a shot.mjs flag or routes lookup that prints which route shows a given string. Ship task filed as merge fr-rows.
