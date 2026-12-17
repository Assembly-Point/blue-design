# Mixer node patch

## Asked

make mixer use nodal links like FL Studio to represent sends and inputs

## Plan

- [x] Patch.tsx: SVG node graph (channels, Send A/B, Main) with cables
- [x] Knob drag sets level, click connects/cuts, drag port to port patches
- [x] Added to AudioMixer above the master EQ; fr/en `routing` key
- [x] Checked in browser (drag knob, drag-to-connect)

## Decisions

- Cable thickness = level; cables share the existing engine settings, so strips and cables stay in sync.
- Knobs are focusable sliders (arrows, Enter) for keyboard use.

## Files touched

- packages/audio/src/Patch.tsx, Mixer.tsx, catalog.ts, CHANGELOG.md

## Changelog line

Mixer: new Routing view with node cables.
fr: Mélangeur : vue Routage avec câbles.

## Retro

Duration: 25 min; Verified how: browser pane, dragged a knob and a new cable; Wasted time on: knob overlap tuning, demo app moved mid-task; Faster next time: n/a; Perfect? yes; Follow-up: narrow phones scroll the graph sideways (min-w 560).
