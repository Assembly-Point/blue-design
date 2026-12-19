# APDS contrast: status chips, calendar days, builder chrome

## Asked

Alex (thread "Fix contrast issues from audit"): fix the contrast failures from the audit across all themes, push to main.

## Plan

- [x] Run axe (serious/critical, WCAG 2 AA) on the built app, light and dark, phone and desktop
- [x] Status chips (text-ok/warn/bad on a 15% tint) fail 4.15:1 in light: text now uses the status colour mixed 60% toward the text colour
- [x] Calendar days outside the month used opacity-40, so they failed: now text-mute
- [x] Builder chrome read --ap-fg, --ap-panel etc., which do not exist, so light mode got light text on light background: mapped to real tokens
- [x] Re-run axe: 0 color-contrast failures (was 17 serious nodes on light)
- [ ] npm run check, changelog line, push main

## Decisions

- Chip ink is defined in packages/ui/src/theme.css with @theme inline, so each skin and mode resolves it on the element itself.
- Status tokens (--ap-ok etc.) are unchanged, so icons and borders look the same.
- Non-contrast axe failures (focus, nested-interactive, labels, target-size, ARIA) left as they are; listed in OPEN.md.

## Files touched

- packages/ui/src/theme.css, Badge.tsx
- packages/data/src/JobPipeline.tsx, WatchedFolder.tsx, Calendar.tsx
- apps/builder/src/styles.css
- CHANGELOG.md

## Changelog line

Status words and calendar days outside the month are easier to read in light mode, and the builder's own panels follow the page's light or dark theme.
  fr: Les mots d'état et les jours hors du mois du calendrier sont plus lisibles en mode clair, et les panneaux du constructeur suivent le thème clair ou sombre de la page.

## Retro

Duration: about 40 min; Verified how: axe run on the built app (286 of 356 pass, 0 color-contrast, remaining failures are other rules), unit tests for ui/data/tokens (836 pass), tsc; Wasted time on: first a11y run needed local Chromium path; Faster next time: start the axe run first; Perfect? no; Follow-up: skins other than default not measured in the browser; dark-mode chip ink not visually checked.
