# Orb in voice input

## Asked

"Orb in voice input": the listening orb inside the voice field.

## Plan

- [x] `Input` gets a `trailing` slot
- [x] Magic page voice field shows a 22 px orb, same mic level as the outline

## Decisions

- Orb only while listening and the mic works; no fake signal.
- Left MagicOutline and magic.css alone (another session reworked the outline in 51f5bd1).

## Files touched

- packages/ui/src/Input.tsx, apps/site/src/Magic.tsx

## Changelog line

Input fields can show a listening orb at their end, glowing with your voice next to the magic outline.
fr: Les champs de saisie peuvent afficher une orbe d’écoute à leur extrémité, qui brille avec votre voix à côté du contour magique.

## Retro

Duration: 6 min; Verified how: built, ran with a stand-in mic in the browser pane (dark, desktop); Perfect? no; Follow-up: phone width, light mode and a real mic not checked
