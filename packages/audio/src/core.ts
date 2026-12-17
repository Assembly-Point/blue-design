// Everything that needs no React (and no DOM beyond WebAudio).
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
export { MusicPlayer } from './music';
export { Narrator, type SpeakOptions } from './narrator';
export { type MusicEvent, midiToHz, stepEvents, type Voice } from './patterns';
export * from './settings';
export { noise, SYNTH_SOUNDS, type SynthFn, type SynthOpts, tone } from './synth';
export { encodeWav, wavDataUrl } from './wav';
