/**
 * scrub-model.ts: the number maths behind ScrubField, free of React so a plain DOM app can use it too.
 * Ported from the Card Studio (Folding v6) number fields.
 */

/** Rounds `value` to the nearest step counted from `min`, then clamps it to [min, max]. */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const snapped = Math.round((value - min) / step) * step + min;
  // Two more decimals than the step has, so 0.1 steps do not print as 0.30000000000000004.
  const decimals = (String(step).split('.')[1] ?? '').length;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(decimals + 2))));
}

export interface ScrubInput {
  startValue: number;
  deltaPixels: number;
  min: number;
  max: number;
  step: number;
  /** Shift held: ten times slower. */
  fine?: boolean;
  /** Drag distance that sweeps the whole range. */
  pixelsForFullRange?: number;
}

/** The value a drag on the label lands on. */
export function scrubbedValue({
  startValue,
  deltaPixels,
  min,
  max,
  step,
  fine = false,
  pixelsForFullRange = 240,
}: ScrubInput): number {
  const sensitivity = ((max - min) / pixelsForFullRange) * (fine ? 0.1 : 1);
  return snapToStep(startValue + deltaPixels * sensitivity, min, max, step);
}

/** Shift+Arrow steps ten times further, Alt+Arrow ten times finer. Null for plain arrows. */
export function arrowValue(
  value: number,
  direction: 1 | -1,
  modifiers: { shift: boolean; alt: boolean },
  { min, max, step }: { min: number; max: number; step: number },
): number | null {
  if (!modifiers.shift && !modifiers.alt) return null;
  const size = modifiers.shift ? step * 10 : step / 10;
  return Math.min(max, Math.max(min, Number((value + direction * size).toFixed(4))));
}
