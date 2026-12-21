import { type CSSProperties, useEffect, useState } from 'react';
import { type BurnInOffset, burnInOffset } from './burnInMath';
import { motionReduced } from './motionPref';

/** Only the hour matters, so a slow poll is enough. */
const CHECK_INTERVAL_MS = 30_000;

export interface BurnInShift extends BurnInOffset {
  /** Spread on the element: moves it with `translate`, and eases the move unless motion is reduced. */
  style: CSSProperties;
}

/**
 * Drifts always-on, high-contrast text (a clock, a temperature) a few pixels once an hour so it never
 * sits in the same pixels all day. Give each element its own `seed` (0, 1, 2) so they move apart.
 * The move is instant when motion is reduced (OS, Appearance or economy mode); it is never skipped,
 * because burn-in protection is not decoration.
 */
export function useBurnInShift(rangePx = 16, jitterPx = 6, seed = 0): BurnInShift {
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const id = setInterval(() => setHour(new Date().getHours()), CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const { x, y } = burnInOffset(hour, rangePx, jitterPx, seed);
  return {
    x,
    y,
    style: {
      translate: `${x}px ${y}px`,
      transition: motionReduced() ? 'none' : 'translate 4s var(--ap-ease, ease)',
    },
  };
}
