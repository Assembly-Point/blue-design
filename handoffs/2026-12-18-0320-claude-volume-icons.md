# Dynamic volume icons

## Asked

"use dynamic icons (create if missing in vvd-icons) of volume so it goes from muted to 3 lines of audio" (screenshot: the Volume slider on the Comparisons page).

## Plan

- [x] Add `volume-max` (3 lines) to vvd-icons; redraw volume-off, volume, volume-high on the same speaker body so the icon only adds lines
- [x] `volumeIconName` (pure thresholds) + `VolumeIcon` in packages/ui, with a test
- [x] Use it on the volume sliders (Comparisons x2, UI basics demo) and the mixer mute buttons
- [x] Look at the four glyphs in a screenshot
- [ ] Look at the live slider on /design/comparisons while dragging (not run)

## Decisions

- Levels: 0 or muted = crossed speaker; up to 33 % one line; up to 66 % two; above that three.
- Existing glyph geometry moved 2 px left so the third line fits inside the 24 px box.
- Bus rows in the mixer keep their Music icon (it names the bus, not the level).

## Files touched

- packages/ui/src/vvd-icons.json, VolumeIcon.tsx, volumeIcon.ts, volumeIcon.test.ts, index.ts
- packages/shell/src/AudioMixer.tsx
- apps/site/src/demos/MoreComponents.tsx, Mui.tsx, apps/site/src/demo/UiBasicsDemo.tsx

## Changelog line

The volume sliders and mute buttons show a speaker that follows the level, from muted to three sound lines.
  fr: Les curseurs de volume et les boutons muet affichent un haut-parleur qui suit le niveau, de muet à trois lignes de son.

## Retro

Duration: 15 min; Verified how: unit test, typecheck, glyph screenshot; Wasted time on: nothing; Faster next time: run npm ci first; Perfect? no; Follow-up: watch the slider live in a browser; if the vvd-icons source repo is separate, copy the new volume-max and redrawn volume glyphs there too.
