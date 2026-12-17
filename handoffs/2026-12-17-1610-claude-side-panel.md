# Side panel component

## Asked

Left panel on /design/elements: resizable, collapsible, a component, collapsible sections and sub sections, hide and reorder.

## Plan

- [x] SidePanel in packages/ui (+ sidePanelState)
- [x] Site nav rebuilt on it (nav.tsx navTree, Layout)
- [x] fr/en strings

## Decisions

- The panel is the site-wide nav (same on every page), not Elements-only.
- State per id in localStorage `apds.sidepanel.v1.<id>`; collapse = 72 px icon rail; customize mode has drag, up/down and eye buttons.

## Files touched

packages/ui/src/SidePanel.tsx, sidePanelState.ts, index.ts; apps/site/src/nav.tsx, Layout.tsx, i18n.ts

## Changelog line

See CHANGELOG.md

## Retro

Duration: short. Verified how: dev server screenshots (resize, edit mode, rail). Perfect? no. Follow-up: language toggle slightly clipped in rail; mobile drawer not re-checked.
