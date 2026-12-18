/**
 * motion.ts: lets charts follow the app's adaptive performance mode.
 *
 * Context: every Blue Design app detects weak devices and switches to economy mode (fewer animations,
 * lighter effects). The detection lives in @blue-design/adaptive. Charts must respect it without each
 * chart re-implementing the rules.
 * What it implements: useChartMotion, a hook that reads the current perf profile and returns
 * three things: whether to animate at all, a duration helper for animations, and a helper that
 * stretches polling intervals on weaker devices. Charts such as the demos use pollMs to slow
 * their refresh rate.
 * Gotcha: in economy mode animate is false, so charts should draw their final state at once
 * rather than skipping drawing.
 */
import { toChartMotion, toPollInterval, usePerfProfile } from '@blue-design/adaptive';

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
