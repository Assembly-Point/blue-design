# Shared menu rows 44 px on touch and phones
## Asked
Task shared-menulist-menu-rows (found by impl-106, PR #205): menu rows are 36 px, below the 44 px tap rule on phones. Fix once in the shared component, 36 px compact with a mouse on desktop, scroll when taller than the viewport.

## Plan
- [x] Worktree agent/menu-rows at apds-menu-rows, npm ci
- [x] Row height from one CSS var --ap-menu-row (36 px default, 44 px in the coarse/phone media block of responsive.css)
- [x] MenuList rows and the charts node menus read the var; Dropdown row class reads it too
- [x] Menu panel scrolls (max-height calc(100dvh - 24px))
- [x] Proof shots at 390 and 1280, light, dark, fr at 390
- [x] Changelog line (en + fr)
- [ ] checks, PR, ship task

## Decisions
- The task named packages/ui, but MenuList lives in packages/commands; the node menus live in packages/charts. Fixed all three through the one var.
- Column picker on kitchen (/design/app/kitchen/) is not role=menuitem buttons (custom rows); left alone, out of scope.

## Files touched
- packages/ui/src/responsive.css, packages/ui/src/theme.css
- packages/commands/src/MenuList.tsx
- packages/charts/src/NodeMenus.tsx, packages/charts/src/NodeMenuDropdown.tsx
- CHANGELOG.md

## Changelog line
Menus on phones and touch screens: every menu row is 44 px tall, and rows stay 36 px with a mouse on desktop. A long menu scrolls inside the screen.
  fr: Sur téléphone et écran tactile, chaque ligne de menu fait 44 px de haut, et les lignes restent à 36 px à la souris sur ordinateur. Un menu long défile dans l’écran.

## Retro
Duration: ~40 min; Verified how: shot.mjs --eval heights at 390 and 1280 (kanban-lanes card menu, irrigation File menu, phone fr), PNGs viewed; Wasted time on: wrong worktree path from bash backslashes; Faster next time: use forward slashes in worktree add; Perfect? no (kitchen column picker not measured as menuitem); Follow-up: none.
