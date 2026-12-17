/**
 * sliderMath.ts: the fill position of a range slider, as a percent from 0 to 100.
 *
 * Kept apart from Slider.tsx so the logic can be tested without a DOM.
 * Values outside the range are clamped; a degenerate range (min equal to max) reads as 0.
 */
export function sliderPercent(value: number, min: number, max: number): number {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0 || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, ((value - min) / span) * 100));
}
