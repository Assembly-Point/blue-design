# Node editor at 390: toolbar overflow (node-editor-at-390)
## Asked
Task node-editor-at-390 (scout-22): on /design/app/irrigation/ at 390 the toolbar overflows sideways, Undo/Redo cut off, workflow name truncated. Fix with 44 px targets, no horizontal scroll, wrapping name.

## Plan
- [x] worktree agent/node-phone from origin/main, npm ci
- [x] toolbars wrap (flex-wrap), 44 px targets on phone (min-h-11 min-w-11, sm: back to 32 px)
- [x] workflow name field flexes with a title tooltip; picker and confirm buttons 44 px on phone
- [x] proof shots 390/1280 light/dark, fr 390; measured scrollWidth == clientWidth
- [ ] PR, ship task, retro

## Decisions
- Wrap instead of KebabMenu: every action stays visible, no new menu to build.
- Run-state status chip not added: the toolbar already has a role=status line; filed as follow-up.

## Files touched
- packages/charts/src/NodeToolbar.tsx
- packages/charts/src/NodeMenuDropdown.tsx
- CHANGELOG.md

## Changelog line
On phones the node graph toolbar wraps onto more lines instead of running off the screen.
  fr: Sur téléphone, la barre d’outils du graphe de nœuds passe à la ligne au lieu de déborder.

## Retro
Duration: about 30 min; Verified how: build, shot.mjs --eval (scrollWidth == clientWidth, Undo/Redo rects inside 390), PNG review light/dark/fr; Wasted time on: flaky eval before React mount (fixed with --wait-text); Faster next time: a shot.mjs flag to wait for a selector; Perfect? no; Follow-up: FR select and name input still truncate long names (title tooltip only).
