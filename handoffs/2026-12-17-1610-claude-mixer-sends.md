# Audio mixer: routing, effect sends, parametric EQ, peak hold, spectrogram

## Asked

Route channels to main or to sends; sends get effects (reverb, EQ); metronome should not have reverb; EQ much nicer; meters show peak hold; spectrogram viewer.

## Plan

- [x] Settings: toMain + send[2] per channel, 5-band EQ, 2 sends (reverb|echo + own EQ); old saves migrate
- [x] Engine graph: per-bus toMain and send gains, send chains, master EQ, spectrum analyser, `direct` play option
- [x] Metronome plays `direct` (no sends, no reverb)
- [x] UI: EqEditor (drag dots, wheel = Q, live spectrum behind), Meter with peak hold, SendPanel, Spectrogram
- [x] Tests updated, lint, typecheck, looked at in the browser

## Decisions

- Reverb is no longer global: it is Send A (default 18% from SFX and music). Send B is echo, off by default.
- Narrator is speech synthesis, so it cannot reach sends or the EQ (unchanged).
- Peak line holds 1.5 s then sinks; click the meter to clear.

## Files touched

packages/audio/src: settings, engine, music, Mixer, Meter, EqEditor, Spectrogram, eqmath, messages, audio.test; apps/site/src/Audio.tsx (example line)

## Changelog line

Mixer: route each channel to main and/or two effect sends (reverb, echo, each with its own EQ), a drag-to-edit 5-band EQ with the live spectrum, meters that hold their peak, and a spectrogram. The metronome no longer gets reverb.

## Retro

Duration: ~25 min; Verified how: vitest, biome, tsc, browser run with music playing; Wasted time on: shell package import broken by another agent, used a temp page; Faster next time: n/a; Perfect? no; Follow-up: French wording to be checked by a native speaker; the shell build error (NewBuildBanner missing) is another agent's.
