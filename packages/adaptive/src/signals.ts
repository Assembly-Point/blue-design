/**
 * signals.ts: scores what the device and page show, and picks a performance mode
 * Each reading of the device (memory, cores, battery, data saver, network, GPU, frame rate) becomes a weighted Signal.
 * collectSignals gathers them, recommend adds the weights into one score, and modeForScore turns the score into a mode.
 * Scores from 0 to 24 mean full, 25 to 49 mean balanced, and 50 or more mean economy (BALANCED_AT and ECONOMY_AT).
 * Each signal also carries its raw value, so the panel can explain "why we switched" in plain words.
 * The frame-rate signals take their input from FrameStats, so a page with no samples yet gives no frame score.
 */

import type { EnvSnapshot, FrameStats, PerfMode, Recommendation, Signal, SignalId } from './types';

/** Score thresholds: 0..24 full, 25..49 balanced, 50+ economy. */
export const BALANCED_AT = 25;
export const ECONOMY_AT = 50;

const sig = (id: SignalId, weight: number, value: Signal['value'] = null): Signal => ({
  id,
  weight,
  value,
});

export function memorySignal(gb: number | null): Signal {
  if (gb === null) return sig('memory', 0);
  return sig('memory', gb <= 2 ? 40 : gb <= 4 ? 20 : 0, gb);
}

export function coresSignal(n: number | null): Signal {
  if (n === null) return sig('cores', 0);
  return sig('cores', n <= 2 ? 30 : n <= 4 ? 12 : 0, n);
}

/** Battery saver: low and not charging. Charging never counts against the device. */
export function batterySignal(b: EnvSnapshot['battery']): Signal {
  if (!b) return sig('battery', 0);
  const pct = Math.round(b.level * 100);
  if (b.charging) return sig('battery', 0, pct);
  return sig('battery', b.level <= 0.2 ? 45 : b.level <= 0.4 ? 15 : 0, pct);
}

export const saveDataSignal = (on: boolean): Signal => sig('saveData', on ? 50 : 0);

export function networkSignal(effectiveType: string | null): Signal {
  if (!effectiveType) return sig('network', 0);
  const w =
    effectiveType === 'slow-2g' || effectiveType === '2g' ? 40 : effectiveType === '3g' ? 20 : 0;
  return sig('network', w, effectiveType);
}

export const motionSignal = (reduced: boolean): Signal => sig('motion', reduced ? 25 : 0);
export const dataSignal = (reduced: boolean): Signal => sig('data', reduced ? 15 : 0);

const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;
const WEAK_GPU =
  /mali-4|mali-t|adreno[^a-z0-9]*(2|3)\d\d\b|powervr|intel.*(hd graphics [2-4]\d{3}|gma)|videocore/i;

/** Renderer-string heuristic, used when no real GPU benchmark is available. */
export function gpuSignal(renderer: string | null): Signal {
  if (!renderer) return sig('gpu', 0);
  if (SOFTWARE_GPU.test(renderer)) return sig('gpu', 50, renderer);
  if (WEAK_GPU.test(renderer)) return sig('gpu', 25, renderer);
  return sig('gpu', 0, renderer);
}

/** Needs at least ~30 frames before it speaks. */
export function fpsSignal(f: FrameStats | null): Signal {
  if (!f || f.samples < 30) return sig('fps', 0);
  const fps = Math.round(f.fps);
  return sig('fps', fps < 30 ? 40 : fps < 45 ? 20 : 0, fps);
}

export function longFramesSignal(f: FrameStats | null): Signal {
  if (!f || f.samples < 30) return sig('longFrames', 0);
  const pct = Math.round(f.longFrameRatio * 100);
  return sig('longFrames', f.longFrameRatio > 0.3 ? 25 : f.longFrameRatio > 0.15 ? 12 : 0, pct);
}

/** Thermal proxy: fps stayed low for a long time, which is how a hot throttled device looks. */
export function thermalSignal(lowFpsMs: number): Signal {
  return sig('thermal', lowFpsMs >= 20000 ? 20 : 0, Math.round(lowFpsMs / 1000));
}

export function collectSignals(
  env: EnvSnapshot,
  frames: FrameStats | null,
  lowFpsMs = 0,
): Signal[] {
  return [
    memorySignal(env.deviceMemory),
    coresSignal(env.cores),
    batterySignal(env.battery),
    saveDataSignal(env.saveData),
    networkSignal(env.effectiveType),
    motionSignal(env.reducedMotion),
    dataSignal(env.reducedData),
    gpuSignal(env.gpuRenderer),
    fpsSignal(frames),
    longFramesSignal(frames),
    thermalSignal(lowFpsMs),
  ];
}

export function modeForScore(score: number): PerfMode {
  return score >= ECONOMY_AT ? 'economy' : score >= BALANCED_AT ? 'balanced' : 'full';
}

/**
 * Combine signals. Weights add up (two moderate problems are worse than one) and cap at 100.
 * Explicit asks (Save-Data, battery saver) are strong enough alone to reach economy.
 */
export function recommend(signals: Signal[]): Recommendation {
  const score = Math.min(
    100,
    signals.reduce((a, s) => a + s.weight, 0),
  );
  return {
    score,
    mode: modeForScore(score),
    signals,
    reasons: signals.filter((s) => s.weight > 0).sort((a, b) => b.weight - a.weight),
  };
}

const RANK: Record<PerfMode, number> = { full: 0, balanced: 1, economy: 2 };
/** Positive when `a` is lighter (more economical) than `b`. */
export const compareModes = (a: PerfMode, b: PerfMode): number => RANK[a] - RANK[b];
