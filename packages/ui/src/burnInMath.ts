/**
 * burnInMath.ts: the pure rule behind useBurnInShift.
 *
 * Context: a screen that is on all day (a kiosk, a wall clock, a status board) leaves its brightest
 * static glyphs in the same pixels for hours, which can burn into OLED and LED panels. The fix is a
 * slow, small drift of those glyphs. This file only answers "how far, for this hour".
 * The answer is deterministic from the hour, never random, so a page that reloads inside the same
 * hour lands on the same offset instead of jumping. `seed` gives each element its own phase, so a
 * clock and a temperature do not slide in lockstep.
 */

export interface BurnInOffset {
  x: number;
  y: number;
}

/** A small integer hash: the same input always gives the same number in [0, mod). */
function pseudo(seed: number, mod: number): number {
  return ((seed * 2654435761) >>> 0) % mod;
}

/**
 * Where an element sits for a given hour: one of three columns (left, middle, right, `rangePx`
 * apart) plus up to `jitterPx` of extra drift on each axis.
 */
export function burnInOffset(hour: number, rangePx = 16, jitterPx = 6, seed = 0): BurnInOffset {
  const slot = (((hour + seed) % 3) + 3) % 3;
  const jitterX = pseudo(hour * 31 + 7 + seed * 97, jitterPx * 2 + 1) - jitterPx;
  const jitterY = pseudo(hour * 17 + 3 + seed * 53, jitterPx * 2 + 1) - jitterPx;
  return { x: (slot - 1) * rangePx + jitterX, y: jitterY };
}
