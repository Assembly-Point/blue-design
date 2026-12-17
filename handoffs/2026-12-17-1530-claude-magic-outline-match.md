# Magic outline matches vvd-photo-metadata

## Asked

Fix the magic outline on the Magic page: it looked nothing like vvd-photo-metadata's voice box.

## Plan

- [x] Port orville-glow.js drawing (conic pearl/white ring, voice-driven glow, ripples, 4-point sparks) to a canvas in MagicOutline
- [x] Input `getLevel` prop; Magic page feeds the microphone level (falls back to a simulated breath)
- [x] Screenshot
## Decisions

One canvas over the field (48 px pad), like the reference; removed the CSS border and DOM sparks.

## Files touched

packages/ui/src/{MagicOutline.tsx,magic.css,Input.tsx}, apps/site/src/Magic.tsx, CHANGELOG.md

## Changelog line

In CHANGELOG.md under 2026-12-17.

## Retro

Duration: 15 min; Verified how: built site, voice on in the browser pane (tmp/magic-outline.png); Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: real microphone ripples not tried (blocked in the pane), light mode and phone width not looked at
