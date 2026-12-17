# Loading spinners element

## Asked

Add loading spinners to the app: dynamic, looping, changing, colorful; study the best libraries.

## Plan

- [x] Study SpinKit, epic-spinners, react-spinners, css-loaders, Material
- [x] 23 pure-CSS/SVG spinners in `packages/ui` (`Spinner`, `SpinnerGallery`)
- [x] Gallery on the Elements page and demo; Button `loading` uses the ring
- [x] One variant per spinner for the vetos gallery

## Decisions

- Original implementations inspired by those libraries, no dependency (licences, bundle size).
- Three tones: rainbow (palette plus hue cycle), accent (theme), mono (currentColor).
- Reduced motion slows spinners to 3s instead of stopping them, so they still signal loading.

## Files touched

- packages/ui/src/{Spinner.tsx,SpinnerGallery.tsx,spinners.css,variants.tsx,index.ts,theme.css,Button.tsx}
- apps/site/src/pages.tsx (Elements page)

## Changelog line

Added.

## Retro

Duration: 20 min; Verified how: browser screenshot of Elements page; Wasted time on: shared files edited by another agent (staged only my hunks); Faster next time: n/a; Perfect? yes; Follow-up: none
