# Phone bottom tab bar with badges
## Asked
Implement task phone-bottom-tab-bar (impl-58): count badges, dot and alert variant on the phone bottom bar, More dot, 44 px targets, safe area, aria-current, demo section.
## Plan
- [x] Read MobileNav (packages/shell/src/Nav.tsx), reuse it instead of rebuilding
- [x] NavBadge type, badge on NavItem, More-button aggregate dot
- [x] CSS badges (colour only), demo badges in componentDemos.tsx
- [ ] Checks, build, screenshots 390/1280 light/dark
## Decisions
- Extended MobileNav rather than a new TabBar file: the bottom bar already exists with safe-area, 56 px targets and aria-current.
- Badges in the More sheet are not drawn; the More button carries the dot.
## Files touched
- packages/shell/src/Nav.tsx, shell.css, index.ts, demos/componentDemos.tsx, CHANGELOG.md
## Changelog line
The phone bottom bar shows count badges and dots, with a red alert variant; More shows a dot for hidden items.
  fr: La barre du bas des téléphones affiche des pastilles de compte et des points, avec une variante d’alerte en rouge; le bouton Plus affiche un point pour les éléments cachés.
## Retro
Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? ; Follow-up:
