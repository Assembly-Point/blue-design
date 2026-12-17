/**
 * core.ts: the React-free entry point of the audio package
 * This file gathers everything that needs no React and no DOM beyond WebAudio: the engine, clock, music, narrator, synth and settings.
 * Tests, workers and other packages import from here, so they can run the sound system without a browser UI.
 * index.ts re-exports this file and adds the React hooks and components, so apps normally import from the package root.
 * Keep the exports stable, because each one is a promise to the apps that already use the package.
 * Add a new module here only when it is free of React, so the core stays testable in plain Node.
 */

export { BeatClock, type ClockPosition } from './clock';
export type { DomOptions } from './dom';
export {
  AudioEngine,
  type EngineOptions,
  type EventMapping,
  type PlayArgs,
  type PlayOptions,
  type SoundDef,
} from './engine';
export { Emitter, type Handler } from './events';
export { getMic, MicInput, type MicSnapshot, type MicState } from './mic';
export { MusicPlayer } from './music';
export { Narrator, type SpeakOptions } from './narrator';
export { type MusicEvent, midiToHz, stepEvents, type Voice } from './patterns';
export * from './settings';
export { noise, SYNTH_SOUNDS, type SynthFn, type SynthOpts, tone } from './synth';
export { encodeWav, wavDataUrl } from './wav';
