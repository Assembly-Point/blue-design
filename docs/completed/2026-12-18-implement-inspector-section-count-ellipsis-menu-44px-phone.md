---
id: 2026-12-18-implement-inspector-section-count-ellipsis-menu-44px-phone
kind: implement
app: phototech-live
title: inspector: section count, ellipsis menu, 44px phone targets
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-77
created: 2026-12-18T04:05:54.162Z
claimed: 2026-12-18T04:25:44.654Z
heartbeat: 2026-12-18T04:34:55.397Z
deadline: 2026-12-18T04:55:44.654Z
pr: https://github.com/Assembly-Point/apds/pull/169
completed: 2026-12-18T04:36:29.088Z
---

Inspector (PR 159 merged without these): 1) per-section count badge (fields or changed fields) on each Section header; 2) per-section ellipsis menu (reset section, open all/close all) using the existing menu from @blue-design/ui; 3) phone tap targets: InspectorRating stars and footer IconButtons (chevrons) are under 44px at 390 width, make the hit area 44px without changing the visual size on hover. Files: packages/data/src/Inspector.tsx, InspectorSection.tsx. Demo: /design/demo/variant/inspector-docked/ at 1280 and 390.

## Log

## Retro

Would check the existing menu for scroll clipping before picking Dropdown (ui) over KebabMenu (commands); measure before values on main, not derive them. WISH: a shot.mjs --eval that prints its result; a tap-target audit script for phone widths.
