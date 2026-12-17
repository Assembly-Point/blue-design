/** Pure helpers for SplitPane: size clamping, storage key and keyboard steps. */

export const splitKey = (id: string) => `apds.split.v1.${id}`;

export const clampSize = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Size after an arrow or Home/End key. Returns null for keys SplitPane does not handle. */
export function stepSize(
  size: number,
  key: string,
  shift: boolean,
  min: number,
  max: number,
): number | null {
  const step = shift ? 10 : 2;
  if (key === 'ArrowLeft') return clampSize(size - step, min, max);
  if (key === 'ArrowRight') return clampSize(size + step, min, max);
  if (key === 'Home') return min;
  if (key === 'End') return max;
  return null;
}
