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
