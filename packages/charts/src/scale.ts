/**
 * scale.ts: the maths that maps data values onto the pixels of a chart.
 *
 * Context: every chart in @blue-design/charts (XYChart, BarChart, Donut, the stats) needs to turn a data
 * value into a screen position and to choose tidy axis numbers. This file holds those helpers so
 * the charts agree with each other and the tests can check them without a browser.
 * What it implements: linearScale (a value to a pixel, with an invert function for pointer hits),
 * bandScale (equal bands for bars), niceStep and niceTicks (1, 2 or 5 times a power of ten),
 * extent, nearestIndex (for the crosshair), stack (stacked series), formatCompact (1.2k, 3.4M),
 * canvasBacking (the sharp size for a high-density canvas) and arcPath (the SVG path for a slice).
 * Gotcha: a zero-length domain is widened to 1 so the division never divides by zero.
 */
/** Pure scale and tick helpers. No DOM, fully testable. */

export type Scale = ((v: number) => number) & { invert: (p: number) => number };

export function linearScale(d0: number, d1: number, r0: number, r1: number): Scale {
  const span = d1 - d0 || 1;
  const f = ((v: number) => r0 + ((v - d0) / span) * (r1 - r0)) as Scale;
  f.invert = (p: number) => d0 + ((p - r0) / (r1 - r0 || 1)) * span;
  return f;
}

export interface Band {
  start: (i: number) => number;
  width: number;
  step: number;
}

/** n equal bands in [r0, r1] with `padding` (0..1) of each step left as gap. */
export function bandScale(n: number, r0: number, r1: number, padding = 0.2): Band {
  const step = n > 0 ? (r1 - r0) / n : 0;
  const width = step * (1 - padding);
  return { start: (i) => r0 + i * step + (step - width) / 2, width, step };
}

/** Round a raw step to 1, 2, 5 x 10^k. */
export function niceStep(raw: number): number {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

/** Nice tick values covering [min, max]; ticks[0] <= min and last >= max. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  if (min > max) [min, max] = [max, min];
  const step = niceStep((max - min) / Math.max(1, count));
  const start = Math.floor(min / step + 1e-9) * step;
  const out: number[] = [];
  for (let v = start; v < max + step * 0.999; v += step) {
    out.push(Number(v.toFixed(12)));
    if (out.length > 200) break;
  }
  return out;
}

export function extent(values: number[]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (Number.isFinite(v)) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  return lo > hi ? [0, 1] : [lo, hi];
}

/** Index of the xs entry closest to x (xs ascending). */
export function nearestIndex(xs: number[], x: number): number {
  if (xs.length === 0) return -1;
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((xs[mid] ?? 0) < x) lo = mid + 1;
    else hi = mid;
  }
  if (lo > 0 && Math.abs((xs[lo - 1] ?? 0) - x) <= Math.abs((xs[lo] ?? 0) - x)) return lo - 1;
  return lo;
}

/** Stack series values; returns [lower, upper] per series per point. Negatives clamp to 0. */
export function stack(series: number[][]): Array<Array<[number, number]>> {
  const n = series[0]?.length ?? 0;
  const base = new Array<number>(n).fill(0);
  return series.map((s) =>
    s.map((v, i) => {
      const lo = base[i] ?? 0;
      const hi = lo + Math.max(0, v);
      base[i] = hi;
      return [lo, hi] as [number, number];
    }),
  );
}

export function formatCompact(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e9) return `${trim(v / 1e9)}G`;
  if (a >= 1e6) return `${trim(v / 1e6)}M`;
  if (a >= 1e4) return `${trim(v / 1e3)}k`;
  return trim(v);
}
function trim(v: number): string {
  return String(Number(v.toFixed(Math.abs(v) < 10 ? 2 : 1)));
}

/** CSS pixel size to canvas backing size for a device pixel ratio. */
export function canvasBacking(w: number, h: number, dpr: number) {
  const r = Math.max(1, Math.min(4, dpr || 1));
  return { width: Math.round(w * r), height: Math.round(h * r), ratio: r };
}

/** Arc path for donut segments; angles in radians, 0 at 12 o'clock, clockwise. */
export function arcPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const full = a1 - a0 >= Math.PI * 2 - 1e-6;
  if (full) a1 = a0 + Math.PI * 2 - 1e-4;
  const p = (r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  return `M${x0},${y0}A${r1},${r1} 0 ${large} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${large} 0 ${x3},${y3}Z`;
}
