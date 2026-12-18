import { getPerfMode, subscribePerfMode } from './adaptive';
import type { PerfMode } from './types';

/** Particle quality scale (0.3 to 1) for a mode. The mode already honours the user's override. */
export const PARTICLE_QUALITY: Readonly<Record<PerfMode, number>> = {
  full: 1,
  balanced: 0.7,
  economy: 0.4,
};

export const particleQualityFor = (mode: PerfMode): number => PARTICLE_QUALITY[mode];

/**
 * Keeps the particle engine's quality in step with the adaptive mode.
 * Pass `setParticleQuality` from @blue-design/ui (no package dependency needed). Returns a disconnect function.
 */
export function connectAdaptiveToParticles(setQuality: (scale: number) => void): () => void {
  const apply = () => setQuality(particleQualityFor(getPerfMode()));
  apply();
  return subscribePerfMode(apply);
}
