import { type BusName, clamp, type StorageLike, type SyncGrid } from './settings';
import type { SynthFn } from './synth';

/** One named sound. Give it a `synth` function, `samples` (urls), or both: the mixer chooses which to play. */
export interface SoundDef {
  synth?: SynthFn;
  samples?: string[];
  bus?: BusName;
  /** Loudness trim for this sound, 1 = as made. */
  gain?: number;
}

export interface PlayOptions {
  bus?: BusName;
  /** 0..1 loudness of this hit. */
  volume?: number;
  /** Semitones. */
  pitch?: number;
  /** -1 left .. 1 right. */
  pan?: number;
  /** Override the mixer's rhythm sync for this hit. */
  sync?: SyncGrid | 'inherit';
  /** Skip the channel strips and the sends: the sound goes straight to the master EQ and main (the metronome does). */
  direct?: boolean;
}

export type PlayArgs = PlayOptions & { sound: string };
export type EventMapping =
  | string
  | PlayArgs // biome-ignore lint/suspicious/noExplicitAny: mappings read app-defined event details
  | ((detail: any) => string | PlayArgs | null | undefined);

export interface BusNodes {
  input: GainNode;
  duck: GainNode;
  level: GainNode;
  analyser: AnalyserNode;
  /** 1 when the channel is routed to main. */
  toMain: GainNode;
  /** One gain per send: how much of the channel goes to each effect bus. */
  sends: GainNode[];
}

/** A chain of EQ filters: connect into `input`, take sound from `output`. */
export interface EqChain {
  input: BiquadFilterNode;
  output: BiquadFilterNode;
  bands: BiquadFilterNode[];
}

export interface SendNodes {
  input: GainNode;
  reverbIn: GainNode;
  echoIn: GainNode;
  reverb: ConvolverNode;
  delay: DelayNode;
  eq: EqChain;
  ret: GainNode;
  irSize: number;
}

export interface Graph {
  buses: Record<BusName, BusNodes>;
  sends: SendNodes[];
  /** Everything meets here, before the master EQ. */
  mix: GainNode;
  eq: EqChain;
  main: GainNode;
  analyser: AnalyserNode;
  /** A bigger analyser on the main output, for the EQ backdrop and the spectrogram. */
  spectrum: AnalyserNode;
}

export interface EngineOptions {
  /** Where the mixer is remembered. Defaults to localStorage when there is one. */
  storage?: StorageLike | null;
  /** Wait for the first user gesture before the context starts (browsers require it). Default true. */
  autoUnlock?: boolean;
}

/** Default event to sound mapping: apps override with `engine.map()`. */
export const DEFAULT_MAP: Record<string, EventMapping> = {
  'ui:click': (d) => d?.sound ?? 'click',
  'ui:toggle': (d) => d?.sound ?? (d?.on ? 'toggleOn' : 'toggleOff'),
  'ui:hover': (d) => d?.sound ?? 'hover',
  'ui:scroll': (d) => ({ sound: 'tick', volume: clamp(0.4 + (d?.speed ?? 0) * 0.6, 0, 1) }),
  'ui:type': 'type',
  'ui:open': 'open',
  'ui:close': 'close',
  'notify:success': 'success',
  'notify:error': 'error',
  'notify:info': 'notify',
};

export function makeImpulse(c: BaseAudioContext, seconds: number): AudioBuffer {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return buf;
}

export const roomSeconds = (size: number) => 0.3 + size * 3.2;
export const BUS_NAMES: BusName[] = ['sfx', 'music', 'narrator'];
