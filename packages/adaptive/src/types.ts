/**
 * types.ts: the shared vocabulary of adaptive performance, with no DOM and no React
 * This file defines the words the whole package uses: the modes, the preferences, the environment snapshot, the signals and the profile.
 * It also holds the default effect toggles, so every file starts from the same defaults.
 * Nothing here may import the DOM or React, so the rules run in plain Node tests.
 * Other files import these types to stay consistent, and changing a name here is a breaking change for every consumer.
 * Read this file first when you need to understand what a "signal" or a "profile" is.
 */

export type PerfMode = 'full' | 'balanced' | 'economy';
export const MODES: readonly PerfMode[] = ['full', 'balanced', 'economy'];
/** What the person picked: Auto lets the signals decide, anything else always wins. */
export type PerfPref = 'auto' | PerfMode;

export interface BatteryState {
  /** 0..1 */
  level: number;
  charging: boolean;
}

/** A plain-data picture of the device. The browser reader fills it; tests and the demo inject their own. */
export interface EnvSnapshot {
  /** navigator.deviceMemory in GB (Chromium caps it at 8), null when unknown. */
  deviceMemory: number | null;
  cores: number | null;
  battery: BatteryState | null;
  saveData: boolean;
  /** Network Information effectiveType: 'slow-2g' | '2g' | '3g' | '4g'. */
  effectiveType: string | null;
  reducedMotion: boolean;
  reducedData: boolean;
  /** WebGL unmasked renderer string, null when unavailable. */
  gpuRenderer: string | null;
  visible: boolean;
}

export interface Env {
  read(): EnvSnapshot;
  /** Calls `fn` when something (battery, media queries, visibility) changes. Returns an unsubscribe. */
  subscribe(fn: () => void): () => void;
}

export interface FrameStats {
  fps: number;
  /** Share of frames slower than 50 ms, 0..1. */
  longFrameRatio: number;
  samples: number;
}

export type SignalId =
  | 'memory'
  | 'cores'
  | 'battery'
  | 'saveData'
  | 'network'
  | 'motion'
  | 'data'
  | 'gpu'
  | 'fps'
  | 'longFrames'
  | 'thermal';

/** One reading. `weight` is how much it argues for a lighter mode (0 = fine). */
export interface Signal {
  id: SignalId;
  weight: number;
  /** Raw value for the message ("2" GB, "15" %), null when the device does not say. */
  value: number | string | null;
}

export interface Recommendation {
  /** 0 (strong device) .. 100 (very weak). */
  score: number;
  mode: PerfMode;
  signals: Signal[];
  /** Signals with weight > 0, strongest first. */
  reasons: Signal[];
}

/** Which groups of effects economy reduces. The person can switch each off. */
export type EffectKey = 'motion' | 'blur' | 'shadows' | 'three' | 'charts' | 'polling';
export const EFFECT_KEYS: readonly EffectKey[] = [
  'motion',
  'blur',
  'shadows',
  'three',
  'charts',
  'polling',
];
export type EffectToggles = Record<EffectKey, boolean>;
export const DEFAULT_EFFECTS: EffectToggles = {
  motion: true,
  blur: true,
  shadows: true,
  three: true,
  charts: true,
  polling: true,
};

export type AaMode = 'none' | 'msaa' | 'smaa';

/** Numbers other packages consume. */
export interface PerfProfile {
  mode: PerfMode;
  pixelRatioCap: number;
  shadows: boolean;
  ao: boolean;
  aa: AaMode;
  targetFps: number;
  /** Multiplier for particle and instance counts, 0..1. */
  particles: number;
  /** 1 = normal, 0 = no animation or transition at all. */
  animationScale: number;
  threeEnabled: boolean;
  threePaused: boolean;
  threeFrameloop: 'always' | 'demand';
  chartAnimation: boolean;
  /** Multiply every polling interval by this. */
  pollingMultiplier: number;
  blur: boolean;
}

export interface AutoChange {
  from: PerfMode;
  to: PerfMode;
  at: number;
  reasons: SignalId[];
}

export interface AdaptiveState {
  pref: PerfPref;
  /** What Auto currently picked. */
  auto: PerfMode;
  /** What is applied: the override when set, else `auto`. */
  mode: PerfMode;
  effects: EffectToggles;
  recommendation: Recommendation;
  frames: FrameStats | null;
  /** Set after an automatic switch until it is undone or the next change. */
  undo: AutoChange | null;
  simulated: boolean;
  /** Seconds until the next automatic change is allowed, 0 when ready. */
  cooldownLeft: number;
}
