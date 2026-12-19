/**
 * rangeMath.ts: keeps the two ends of a RangeSlider in order, inside the bounds and a gap apart.
 *
 * Kept apart from RangeSlider.tsx so the rules can be tested without a DOM.
 */

export type RangeValue = readonly [low: number, high: number];

/**
 * Applies a move of one thumb. The moved end stops at the other end (minus minGap) instead of
 * pushing it, so a drag never changes the value the person is not touching.
 */
export function moveRangeEnd(
  current: RangeValue,
  end: 'low' | 'high',
  next: number,
  min: number,
  max: number,
  minGap = 0,
): [number, number] {
  const [low, high] = normalizeRange(current, min, max, minGap);
  const gap = Math.max(0, Math.min(minGap, max - min));
  const v = Number.isFinite(next) ? next : end === 'low' ? low : high;
  if (end === 'low') return [clamp(v, min, high - gap), high];
  return [low, clamp(v, low + gap, max)];
}

/** Clamps both ends into [min, max], swaps them when reversed and widens to minGap when too close. */
export function normalizeRange(
  value: RangeValue,
  min: number,
  max: number,
  minGap = 0,
): [number, number] {
  if (!(max > min)) return [min, min];
  const gap = Math.max(0, Math.min(minGap, max - min));
  let a = clamp(finiteOr(value[0], min), min, max);
  let b = clamp(finiteOr(value[1], max), min, max);
  if (a > b) [a, b] = [b, a];
  if (b - a < gap) {
    b = Math.min(max, a + gap);
    a = b - gap;
  }
  return [a, b];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function finiteOr(v: number, fallback: number): number {
  return Number.isFinite(v) ? v : fallback;
}
