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
}

export interface Graph {
  buses: Record<BusName, BusNodes>;
  mix: GainNode;
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  dry: GainNode;
  reverb: ConvolverNode;
  wet: GainNode;
  main: GainNode;
  analyser: AnalyserNode;
  irSize: number;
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

/** Loudness 0..~1 of an analyser: root mean square of its time-domain samples, scaled for meters. */
export function analyserRms(a: AnalyserNode, buf: Float32Array<ArrayBuffer>): number {
  a.getFloatTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += (buf[i] as number) ** 2;
  return Math.sqrt(sum / buf.length) * 3;
}

/** The narrator has no analyser tap, so its meter is a decaying pulse that follows each spoken word. */
export const speechLevel = (ageMs: number, gain: number): number =>
  Math.exp(-ageMs / 160) * 0.7 * Math.sqrt(gain);
