---
id: 2026-12-17-implement-inspector-sections-rating-footer-actions
kind: implement
app: phototech-live
title: Inspector sections, rating, footer actions
priority: 2
budget_min: 30
attempts: 1
status: completed
agent: impl-71
created: 2026-12-17T23:58:29.055Z
claimed: 2026-12-18T03:58:31.066Z
heartbeat: 2026-12-18T04:02:00.975Z
deadline: 2026-12-18T04:28:31.066Z
pr: https://github.com/Assembly-Point/apds/pull/159
completed: 2026-12-18T04:03:18.280Z
---

# Inspector: collapsible titled sections, rating, flag, footer actions
Reference: `ref-editor-loaded.png` metadata panel (Titre, Description, Personnes with confirmed identity and "Ce n'est pas" action, stars, heart, flag, footer Reanalyser + Appliquer les modifications).
APDS: packages/data/src/Inspector.tsx (272 lines).
Goal: Inspector gets a Section component (title, count, ellipsis menu, collapse, expand all / collapse all), a Rating row (stars with hover preview, colour only), and a footer with secondary and primary actions (primary on the right, 24 px gap).
Files: packages/data/src/Inspector.tsx, new packages/data/src/InspectorSection.tsx, tests for section collapse state in a pure model.
Acceptance: unit tests for the collapse state (expand all, collapse all, toggle); demo screenshot with three sections, light and dark, 390 px wide; footer primary is last in DOM order.

## Log

- 04:02 proof shots taken; footer Save ml-auto fix; reviewing
- 03:58 rebased on origin/main, npm ci running
- 03:14 released (attempt 1): Code done on branch agent/inspector-sections (pushed, commit fe1caba, no PR): inspector-model + tests pass, tsc exit 0, biome, check-layers ok. Proof missing: Inspector demo (variant inspector-docked in packages/data/src/variants.ts) is not on /design/demo/data/ or /design/components/ or /design/wiki/components/ in the built site; eval scroll for aside[aria-label=Inspecteur] found nothing. Need the route that mounts the variant gallery, then 4 PNGs at 1280/390 light/dark.
## Retro

Rebased predecessor branch, reproved in the variant route, fixed footer wrap (Save ml-auto). Would check the variant route first and copy the task's section count/ellipsis list into the PR before claiming done. WISH: a single command that rebases and runs the build+proof shots for a variant id.
