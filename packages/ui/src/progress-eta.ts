/**
 * progress-eta.ts: pure maths for the time left on a long job (no React, no DOM).
 *
 * Where it lives: packages/ui, used by Progress.tsx. Feed it the value and the time of each update;
 * it returns how long is left. The rate is smoothed (exponential moving average), so one slow or fast
 * step does not make the estimate jump around. A stalled job (no progress) slowly lowers the rate,
 * so the estimate grows instead of staying optimistic.
 */

/** How much the newest sample counts (0 to 1). Lower is steadier, higher reacts faster. */
export const ETA_SMOOTHING = 0.25;

export interface RateState {
  value: number;
  atMs: number;
  /** Smoothed amount per millisecond, or null until two samples exist. */
  rate: number | null;
}

/** Folds one progress update into the rate state. Returns the new state (never mutates prev). */
export function nextRate(
  prev: RateState | null,
  value: number,
  atMs: number,
  smoothing: number = ETA_SMOOTHING,
): RateState {
  if (!prev || value < prev.value || atMs < prev.atMs) {
    // First sample, or the job restarted: no rate yet.
    return { value, atMs, rate: null };
  }
  const elapsed = atMs - prev.atMs;
  if (elapsed <= 0) return prev;
  const instant = (value - prev.value) / elapsed;
  const rate = prev.rate === null ? instant : prev.rate * (1 - smoothing) + instant * smoothing;
  return { value, atMs, rate };
}

/**
 * Milliseconds left for `total - value` at `rate`. 0 when done, null when there is no usable rate
 * yet (the caller shows "estimating").
 */
export function remainingMs(value: number, total: number, rate: number | null): number | null {
  if (value >= total) return 0;
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return null;
  return (total - value) / rate;
}

/**
 * A duration for people: "10 s", "2 min 5 s", "1 h 3 min". Always at least 1 s, rounded up,
 * so a job that is nearly done never shows "0 s". Units are the same in French and English.
 */
export function formatDuration(ms: number): string {
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes < 60) return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
  const hours = Math.floor(minutes / 60);
  const minuteRest = minutes % 60;
  return minuteRest === 0 ? `${hours} h` : `${hours} h ${minuteRest} min`;
}

/** Share of the job done, 0 to 100, clamped. */
export function percentOf(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}
