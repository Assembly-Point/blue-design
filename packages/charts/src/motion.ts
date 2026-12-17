import { toChartMotion, toPollInterval, usePerfProfile } from '@apds/adaptive';

export interface ChartMotion {
  /** False in economy: draw the final state at once. */
  animate: boolean;
  /** Animation duration in ms for a base duration (0 when animation is off). */
  duration: (baseMs?: number) => number;
  /** Polling interval in ms for a base interval, stretched on weaker devices. */
  pollMs: (baseMs: number) => number;
}

/** Charts follow the adaptive performance mode: shorter or no animation, slower polling. */
export function useChartMotion(): ChartMotion {
  const p = usePerfProfile();
  return {
    animate: p.chartAnimation,
    duration: (base) => toChartMotion(p, base),
    pollMs: (base) => toPollInterval(base, p),
  };
}
