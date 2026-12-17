/**
 * adapters.ts: turns a performance mode into the settings other libraries understand
 * Other packages (the 3D scenes, the charts, the polling code) speak their own vocabulary, not "full, balanced, economy".
 * This file is the translator: toThreeQuality maps a mode to a three.js quality tier, toChartMotion maps it to chart animation, and toPollInterval stretches polling delays.
 * Each adapter takes the mode or the PerfProfile and returns a plain value, so nothing here touches the DOM or React.
 * toThreeQuality returns null for a mode that does not set a three.js tier, so the scene keeps its own default.
 * Add a new consumer here instead of reading the mode directly in that library, so the mapping lives in one place.
 */

import type { PerfMode, PerfProfile } from './types';

export type ThreeTier = 'low' | 'medium' | 'high' | 'ultra';

/**
 * The 3D quality ceiling for a mode. Null means no cap: the GPU probe decides, as before.
 * The three package takes the lower of this and its own probe, so a weak GPU stays weak.
 */
export function toThreeQuality(mode: PerfMode): ThreeTier | null {
  return mode === 'economy' ? 'low' : mode === 'balanced' ? 'medium' : null;
}

/** Chart animation duration in ms for a profile (0 turns animation off). */
export const toChartMotion = (
  p: Pick<PerfProfile, 'chartAnimation' | 'animationScale'>,
  base = 300,
): number => (p.chartAnimation ? Math.round(base * p.animationScale) : 0);

/** Polling interval in ms, stretched for the mode. */
export const toPollInterval = (baseMs: number, p: Pick<PerfProfile, 'pollingMultiplier'>): number =>
  Math.round(baseMs * p.pollingMultiplier);
