# Listening orb

## Asked

"Listening orb" (Next item on the Magic page): a pearl orb that breathes with your voice.

## Plan

- [x] `ListeningOrb` (CSS vars set per frame, no re-renders) and `useMicLevel` (Web Audio analyser)
- [x] Orb styles in magic.css; Magic page demo; status Built

## Decisions

- Real microphone only; denied or unsupported shows a message, never a fake signal.
- Audio stays in the page: analyser only, no recording, tracks stopped on stop.
- Reduced motion: static glow at a fixed level.

## Files touched

- packages/ui/src/{ListeningOrb.tsx,magic.css,index.ts}, apps/site/src/Magic.tsx

## Changelog line

Add the listening orb: a pearl orb that glows and swells with your voice, on the Magic page.
fr: Ajout de l’orbe d’écoute : une orbe nacrée qui brille et gonfle avec votre voix, sur la page Magie.

## Retro

Duration: 10 min; Verified how: built, ran with a stand-in mic stream in the browser pane (glow shown); Perfect? no; Follow-up: not tried with a real microphone or on a phone
