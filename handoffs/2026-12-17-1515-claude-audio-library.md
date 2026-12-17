# Audio effect library and mixer

## Asked

Event-driven audio library (scroll, click sounds), music like assembly-point, generated or sample sounds, a demo mixer (Main, SFX, Music, Narrator) with narrator, bouncing-ball SFX and music, rhythm sync, reverb, EQ.

## Plan

- [x] Study assembly-point sfx.js and vvd-photo-metadata theme-sounds.js
- [x] packages/audio: engine, clock, synth, music patterns, narrator, DOM binding, mixer UI
- [x] Demo page /design/demo/audio
- [x] Tests (settings, beat clock, emitter, patterns, wav)
- [ ] Wiki page and roadmap entry (follow-up)

## Decisions

- One engine: buses sfx/music/narrator -> EQ (3 bands) -> dry + convolver reverb -> main -> compressor.
- Rhythm sync = BeatClock grid (1/16..bar); music and metronome share the clock, SFX wait for the next grid line.
- A sound can have a `synth` function, `samples`, or both; the mixer's SFX source picks (falls back to what exists).
- Narrator uses speechSynthesis: cannot pass through EQ/reverb (browser limit); clips via playClip() can. Narrator meter pulses on word boundaries.
- Demo samples are WAVs built in code (wavDataUrl), so no binary assets are committed.

## Files touched

packages/audio/*, apps/demo/src/AudioDemo.tsx, audioSamples.ts, router.tsx, Layout.tsx, apps/demo/package.json, package-lock.json, CHANGELOG.md

## Changelog line

Audio: a new sound library ... (see CHANGELOG.md)

## Retro

Duration: ~1h; Verified how: vitest (14 tests), tsc, biome, demo page in browser pane; Wasted time on: shared dev server broke on another agent's HistoryUI.tsx; Faster next time: n/a; Perfect? no; Follow-up: wiki page + roadmap entry, real audio listening check by Alex
