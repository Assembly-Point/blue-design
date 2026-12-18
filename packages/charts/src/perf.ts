/**
 * perf.ts: pure maths behind the performance panel (fps, frame times and the flame graph).
 *
 * Context: PerfPanel.tsx records how long each frame of a Blue Design app took and shows the result to
 * the developer or the user. This file holds the calculations, kept free of DOM and React so the
 * tests can check them directly (perf.test.ts).
 * What it implements: summarize (fps, average, 95th percentile, worst frame, share of frames over
 * the 60 fps budget), percentile (nearest-rank), layoutFlame (turns timed spans into boxes for a
 * flame graph, dropping spans too narrow to see), and selfTimes (time spent in each span, not
 * counting its children, sorted biggest first).
 * Gotcha: summarize returns fps 0 for an empty or zero-length recording, so the panel shows "no data"
 * rather than a fake number.
 */
/** Pure frame statistics and flame layout for the perf panel. */

export interface Span {
  name: string;
  /** ms from frame start */
  start: number;
  dur: number;
  depth: number;
}
export interface FrameRecord {
  /** frame end timestamp in ms */
  t: number;
  /** frame duration in ms */
  ms: number;
  spans: Span[];
}
export interface PerfSummary {
  fps: number;
  avgMs: number;
  p95Ms: number;
  worstMs: number;
  /** share of frames over budget, 0..1 */
  overBudget: number;
  frames: number;
}

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1));
  return sorted[i] ?? 0;
}

export function summarize(frames: FrameRecord[], budgetMs = 1000 / 60 + 0.5): PerfSummary {
  if (frames.length === 0)
    return { fps: 0, avgMs: 0, p95Ms: 0, worstMs: 0, overBudget: 0, frames: 0 };
  const ms = frames.map((f) => f.ms);
  const sum = ms.reduce((a, b) => a + b, 0);
  const sorted = [...ms].sort((a, b) => a - b);
  return {
    fps: sum > 0 ? (frames.length * 1000) / sum : 0,
    avgMs: sum / frames.length,
    p95Ms: percentile(sorted, 0.95),
    worstMs: sorted[sorted.length - 1] ?? 0,
    overBudget: ms.filter((m) => m > budgetMs).length / frames.length,
    frames: frames.length,
  };
}

export interface FlameBox {
  name: string;
  /** 0..1 of the frame width */
  x: number;
  w: number;
  depth: number;
  dur: number;
}

/** Lay spans out as boxes; spans shorter than `minW` of the frame are dropped to keep it legible. */
export function layoutFlame(spans: Span[], totalMs: number, minW = 0.004): FlameBox[] {
  if (totalMs <= 0) return [];
  return spans
    .map((s) => ({
      name: s.name,
      x: s.start / totalMs,
      w: s.dur / totalMs,
      depth: s.depth,
      dur: s.dur,
    }))
    .filter((b) => b.w >= minW)
    .sort((a, b) => a.depth - b.depth || a.x - b.x);
}

/** Self time per span name (duration minus direct children), sorted descending. */
export function selfTimes(spans: Span[]): Array<{ name: string; ms: number }> {
  const acc = new Map<string, number>();
  for (const s of spans) {
    const kids = spans
      .filter(
        (k) =>
          k.depth === s.depth + 1 &&
          k.start >= s.start &&
          k.start + k.dur <= s.start + s.dur + 1e-9,
      )
      .reduce((a, k) => a + k.dur, 0);
    acc.set(s.name, (acc.get(s.name) ?? 0) + Math.max(0, s.dur - kids));
  }
  return [...acc.entries()].map(([name, ms]) => ({ name, ms })).sort((a, b) => b.ms - a.ms);
}
