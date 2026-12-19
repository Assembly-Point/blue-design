# Built packages miss css files

## Asked
Move the home app from Astryx to Blue Design. Installing the packed packages there failed, so this fixes the packages.

## Done
- [x] `scripts/build-packages.mjs` copies the css files that an exported css file imports (`theme.css` needs `spinners.css` and `skeleton.css`) and fails when one is missing from dist
- [x] Component css that esbuild gathers (`dist/src/index.css`, the splash screen) is imported again by the built entry
- [x] The press effect's rules moved from `effects.css` to `ripple.css`, imported by `theme.css`: without `effects.css` the ripple layer took part in the layout and a pressed button grew by 8 px

## Not done
- Nothing known.

## Retro
Verified how: `npm run check`; packed `core`, `tokens`, `i18n`, `ui`, installed them in home, built it and compared screenshots of every screen before and after.
