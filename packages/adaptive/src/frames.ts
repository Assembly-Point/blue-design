/**
 * frames.ts: measures how smooth the page really feels
 * Scores based only on the device spec can miss a slow page, so the controller also watches real frame timing.
 * FrameSampler counts frames with requestAnimationFrame over a short window and keeps the average frame rate.
 * It also counts long frames (anything over LONG_FRAME_MS) because a few big stalls hurt more than a steady low rate.
 * The result is a FrameStats value, which signals.ts turns into the fps and long-frame signals.
 */

import type { FrameStats } from './types';

const LONG_FRAME_MS = 50;
/** A gap this long means the tab slept or paused, not that the device is slow. */
const GAP_MS = 1000;

/** Rolling frame-time sampler fed by requestAnimationFrame timestamps. Pure: you give it the clock. */
export class FrameSampler {
  private deltas: { t: number; d: number }[] = [];
  private last: number | null = null;

  constructor(private readonly windowMs = 3000) {}

  push(now: number): void {
    if (this.last !== null) {
      const d = now - this.last;
      if (d > 0 && d < GAP_MS) this.deltas.push({ t: now, d });
    }
    this.last = now;
    const cutoff = now - this.windowMs;
    while (this.deltas.length > 0 && (this.deltas[0]?.t ?? now) < cutoff) this.deltas.shift();
  }

  /** Forget the previous frame (tab hidden, scene changed). */
  reset(): void {
    this.deltas = [];
    this.last = null;
  }

  stats(): FrameStats | null {
    const n = this.deltas.length;
    if (n === 0) return null;
    const total = this.deltas.reduce((a, x) => a + x.d, 0);
    const long = this.deltas.filter((x) => x.d > LONG_FRAME_MS).length;
    return { fps: total > 0 ? (n / total) * 1000 : 0, longFrameRatio: long / n, samples: n };
  }
}
