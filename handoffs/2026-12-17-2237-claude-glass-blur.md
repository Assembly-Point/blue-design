# Add blur to glass theme panels

## Asked

Alex (via thread): the glass ("Verre") theme panels are see-through with no blur, hard to read. Add a backdrop blur.

## Plan

- [x] Find the glass skin and the Appearance panel (ThemePicker)
- [x] Find why its blur class was missing: apps/site Tailwind never scanned packages/tokens
- [x] Add @source for packages/tokens/src in apps/site/src/styles.css
- [x] Build and check the generated blur, then screenshot light and dark
- [x] Changelog line, lint
- [ ] PR, CI green, merge

## Decisions

- Fixed the scan instead of adding a per-component blur: the existing --ap-blur token (18px on glass) now reaches the panel.

## Files touched

- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line

Glass style blurs the panels behind it (see CHANGELOG.md).

## Retro

- Verified how: build, generated CSS contains backdrop-blur-[var(--ap-blur)], computed backdrop-filter is blur(18px) with adaptive blur forced on, screenshots light and dark.
- Wasted time on: headless browser auto-selects economy mode, which turns blur off. Force it with localStorage apds.adaptive.
- Perfect? yes
