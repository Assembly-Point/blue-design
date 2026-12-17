# Footer in the builder

## Asked

Add the build footer (version, build time, commit, status) to the builder app.

## Plan

- [x] Footer in apps/builder App.tsx, new grid row in styles.css
- [x] buildDefines() in apps/builder/vite.config.ts
- [x] apps/builder added to scripts/check-footer.mjs
- [x] Look at it in the browser pane

## Decisions

- Footer takes the full width in a third grid row (`foot`), so panels keep their height.

## Files touched

apps/builder/src/App.tsx, styles.css, vite.config.ts; scripts/check-footer.mjs; CHANGELOG.md

## Changelog line

The Builder now shows the build version, time since build, commit and app status at the bottom.

## Retro

Duration: 10 min; Verified how: browser pane screenshot; Wasted time on: -; Faster next time: -; Perfect? yes; Follow-up: none
