# Make selected option clearly visible

## Asked

Alex: in Design settings > Appearance, picking 115% does not visibly show which option is selected. Use a shadcn-style track with the selected option clearly highlighted, in the shared component.

## Plan

- [x] Find the shared picker (packages/tokens/src/ThemePicker.tsx)
- [x] Restyle option groups as a track with a solid accent pill for the selected option
- [x] Check the build: Tailwind did not scan packages/tokens/src, so the picker classes were never generated (added @source in apps/site/src/styles.css)
- [x] Screenshot light and dark, desktop and phone (selected pill visible in all four)
- [ ] Check, commit, PR, merge, deploy

## Decisions

- Only ThemePicker changed; LanguageSwitcher and GraphicsQuality already had a clear selected state.
- Skin swatches get an accent ring on the selected card.

## Files touched

- packages/tokens/src/ThemePicker.tsx
- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line

Yes (Appearance selected option).

## Retro

- Duration: about 15 minutes.
- Verified how: token unit tests, tsc, site build, Playwright screenshots (desktop/phone, light/dark).
- Perfect? yes
