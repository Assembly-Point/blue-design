# Kbd key highlight and easier notifications

## Asked

Kbd shows when the shown keys are pressed. The notification menu is a little hard to use.

## Plan

- [x] heldKeys + Kbd highlight, Ctrl+K in the menu uses Kbd
- [x] Bell: one-line header, compact filters, actions on hover, click marks read

## Decisions

- Row click without a link toggles read and keeps the inbox open.

## Files touched

- packages/commands, packages/feedback, apps/site/src/SiteMenu.tsx

## Retro

Duration: 15 min; Verified how: vitest, check, screenshot; Perfect? yes
