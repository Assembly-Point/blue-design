# Phone layout: bottom bar, 44 px targets, bottom sheets

## Asked

Perfect phone layout of the site and demo (375x812, 812x375, 360x640): bottom nav with More sheet, 44 px touch targets, no horizontal overflow, popups as bottom sheets.

## Plan

- [x] Mount MobileNav in apps/site Layout (pinned: Elements, Components, Roadmap, Wiki; rest in More)
- [x] Bottom bar CSS: fixed, hidden from 768 px up
- [x] Body padding for the bar and safe-area inset
- [x] 44 px rules: .aps-btn, a[href], .ap-btn, range, checkbox/radio, economy controls, adaptive summary
- [x] Dialogs become bottom sheets under 768 px
- [x] Onboarding tour lifted above the bar
- [ ] Visual check of the bar in light and dark (blocked, see Retro)
- [ ] npx vitest run and biome on touched packages (blocked, see Retro)

## Decisions

- Landscape 812x375 is at md width, so the desktop side panel (already a collapsible rail) serves as the nav. No separate landscape bar.
- Hamburger drawer kept; the bar complements it.

## Files touched

- apps/site/src/Layout.tsx, apps/site/src/Onboarding.tsx
- packages/shell/src/shell.css, packages/ui/src/responsive.css, packages/adaptive/src/adaptive.css
- CHANGELOG.md

## Changelog line

On a phone the site has a bottom bar (Elements, Components, Roadmap, Wiki and More), popups rise as bottom sheets, and buttons, links, switches and checkboxes are at least 44 px to tap.

fr: Sur téléphone, le site a maintenant une barre du bas (Éléments, Composants, Feuille de route, Wiki et Plus), les fenêtres montent du bas de l’écran, et les boutons, liens, interrupteurs et cases font au moins 44 px pour le toucher.

## Retro

Duration: about 1 h; Verified how: npm run build ok, tsc -p tsconfig.json clean (before the last CSS tweaks), Playwright touch audit at 375, 360 and 812x375 showed 0 small targets on 5 of 6 pages and 1 on /design/demo (fixed after by flex-shrink, not re-run), no horizontal overflow; Wasted time on: wrangler workerd crashed under load, machine process table exhausted by other agents so Playwright could not be re-run; Faster next time: start the static server from dist and audit early; Perfect? no; Follow-up: re-run tmp audit at 375x812, 360x640, 812x375 light and dark, look at the bottom bar and More sheet, run vitest and biome.
