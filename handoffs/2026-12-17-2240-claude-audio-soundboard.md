# Soundboard drum rack on the audio page

## Asked

Alex (voice): on the audio page, add a drum rack at the top called "Soundboard" with the "try it" triggers (click, tap, toggle on, toggle off) as pads.

## Plan

- [x] Read apps/site/src/Audio.tsx and find the try-it sounds
- [x] Add a Soundboard section at the top with four pads, and remove those four from the Try it list
- [x] Format with biome, typecheck
- [ ] Open PR, merge when CI is green, report Live

## Decisions

- Soundboard sits right under the lead paragraph, before "Try it", so it is the first thing on the page.
- Pads use the existing Button and Waves icon, in a 2-column grid on phones and 4 columns from sm up.
- The remaining sounds (open, close, success, error, bounce) and notify:success stay in Try it.

## Files touched

- apps/site/src/Audio.tsx
- CHANGELOG.md
- handoffs/2026-12-17-2240-claude-audio-soundboard.md

## Changelog line

Added a Soundboard drum rack at the top of the audio page, with pads for click, tap, toggle on and toggle off.
  fr: Ajout d'une table de batterie Soundboard en haut de la page audio, avec des tampons pour clic, tap, bascule activée et bascule désactivée.

## Retro

Duration: short; Verified how: biome check, tsc (no errors in Audio.tsx); no visual check run in this session; Wasted time on: n/a; Faster next time: n/a; Perfect? no; Follow-up: look at the Soundboard pads on phone and desktop, light and dark, once deployed.
