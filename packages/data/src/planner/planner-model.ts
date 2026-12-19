/**
 * planner-model.ts: the pure rules of a one-day clock planner (fixed blocks, flowing blocks, elastic axis).
 *
 * Context: ported from Blue List's "Aujourd'hui" page (components/dashboard/today-model.js). DayPlanner.tsx
 * draws it; the app owns the tasks and calls these functions to build the blocks it passes in.
 * Problem: a day has tasks with a fixed time and tasks without one. The ones without must be shown where they
 * would land if the person started now, without hiding behind meetings, and a 5 minute task must stay readable.
 * What it does: flowPlan lays "flow" blocks from now, best first, around the fixed ones (a short task may jump
 * ahead to fill a gap its better neighbour does not fit in); layoutLanes puts overlapping blocks side by side;
 * elasticScale maps minutes to pixels and stretches the short ones; snap, moveBlock and resizeBlock keep every
 * time on the 5 minute drag grid; addBlockAt uses the 15 minute add grid; planMyDay turns flow into fixed times.
 * Gotcha: all times are minutes since midnight. Nothing here reads the clock: the caller passes `now`.
 */

/** Drag grid: every time the planner writes is a multiple of this. */
export const DRAG_STEP = 5;
/** Grid of a block added with a click. */
export const ADD_STEP = 15;
/** Length of a block added with a click. */
export const ADD_LENGTH = 30;
/** Shortest block a resize can leave. */
export const MIN_LENGTH = 5;
/** A flow block that starts at or after this is flagged late. */
export const WORK_END = 18 * 60;
/** Nothing is projected past this: the rest is overflow. */
export const FLOW_LIMIT = 22 * 60;
/** The clock shows these hours by default. */
export const DAY_FROM = 6 * 60;
export const DAY_TO = 19 * 60;
/** Zoom steps, in pixels per hour. */
export const ZOOM_STEPS = [44, 56, 72, 96, 128] as const;
export const DEFAULT_ZOOM = 56;

export type BlockKind = 'fixed' | 'flow';

export interface PlanBlock {
  id: string;
  title: string;
  start: number;
  end: number;
  kind: BlockKind;
  /** A flow block that would start after working hours. */
  late?: boolean;
  /** Any CSS colour, normally a token such as var(--ap-ok). Defaults to the accent. */
  accent?: string;
  done?: boolean;
  /** 0..1, drawn as a ring by the planner when present. */
  progress?: number;
}

/** What flowPlan needs to know about a task without a time. */
export interface FlowTask {
  id: string;
  title: string;
  /** Minutes. */
  estimate: number;
  accent?: string;
  progress?: number;
}

export interface Placed extends PlanBlock {
  lane: number;
  lanes: number;
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/** Nearest multiple of `step`. */
export function snap(min: number, step: number = DRAG_STEP): number {
  return Math.round(min / step) * step;
}

export function ceilTo(min: number, step: number = DRAG_STEP): number {
  return Math.ceil(min / step) * step;
}

function mergeIntervals(list: [number, number][]): [number, number][] {
  const sorted = [...list].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const iv of sorted) {
    const last = out[out.length - 1];
    if (last && iv[0] <= last[1]) last[1] = Math.max(last[1], iv[1]);
    else out.push([iv[0], iv[1]]);
  }
  return out;
}

export interface FlowOptions {
  /** Where the flow starts, normally "now". */
  start: number;
  limit?: number;
  softEnd?: number;
}

export interface FlowResult {
  blocks: PlanBlock[];
  overflow: FlowTask[];
}

/**
 * Lays `tasks` one after the other from `opts.start`, best first (the given order), skipping fixed blocks.
 * The best task that fits right at the cursor goes first, so a short task fills the gap in front of a fixed block
 * that the best task is too long for. A task that cannot end before the limit goes to `overflow`.
 */
export function flowPlan(
  fixed: readonly { start: number; end: number }[],
  tasks: readonly FlowTask[],
  opts: FlowOptions,
): FlowResult {
  const limit = opts.limit ?? FLOW_LIMIT;
  const softEnd = opts.softEnd ?? WORK_END;
  const busy = mergeIntervals(fixed.map((b) => [b.start, b.end]));
  const earliest = (d: number, from: number): number => {
    let s = from;
    let moved = true;
    while (moved) {
      moved = false;
      for (const [a, b] of busy) {
        if (s < b && s + d > a) {
          s = ceilTo(b);
          moved = true;
        }
      }
    }
    return s;
  };
  let cursor = ceilTo(opts.start);
  const blocks: PlanBlock[] = [];
  const overflow: FlowTask[] = [];
  const left = [...tasks];
  while (left.length) {
    const pick = left.findIndex(
      (t) => earliest(t.estimate, cursor) === cursor && cursor + t.estimate <= limit,
    );
    const task = left.splice(pick >= 0 ? pick : 0, 1)[0] as FlowTask;
    const start = pick >= 0 ? cursor : earliest(task.estimate, cursor);
    if (start + task.estimate > limit) {
      overflow.push(task);
      continue;
    }
    blocks.push({
      id: task.id,
      title: task.title,
      start,
      end: start + task.estimate,
      kind: 'flow',
      late: start >= softEnd,
      accent: task.accent,
      progress: task.progress,
    });
    cursor = ceilTo(start + task.estimate);
  }
  return { blocks, overflow };
}

/** Side by side columns for blocks that overlap in time (adjacent blocks do not overlap). */
export function layoutLanes(blocks: readonly PlanBlock[]): Placed[] {
  const sorted = [...blocks].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: Placed[] = [];
  let cluster: Placed[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;
  const close = () => {
    for (const b of cluster) b.lanes = laneEnds.length;
    cluster = [];
    laneEnds = [];
  };
  for (const b of sorted) {
    if (cluster.length && b.start >= clusterEnd) close();
    let lane = laneEnds.findIndex((e) => e <= b.start);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = b.end;
    clusterEnd = cluster.length ? Math.max(clusterEnd, b.end) : b.end;
    const placed: Placed = { ...b, lane, lanes: 1 };
    cluster.push(placed);
    out.push(placed);
  }
  close();
  return out;
}

export interface ElasticScale {
  from: number;
  to: number;
  height: number;
  yOf(minute: number): number;
  minOf(y: number): number;
  ticks(step?: number): { minute: number; y: number; hour: boolean }[];
}

export interface ElasticOptions {
  from?: number;
  to?: number;
  pxPerHour?: number;
  /** A block is never drawn shorter than this many pixels. */
  minBlockPx?: number;
}

/**
 * Time to pixels. Linear at `pxPerHour`, except under a block too short to read: there the minutes stretch so
 * the block gets `minBlockPx`, and everything after it moves down. Hour lines go through yOf, so the axis
 * stays true.
 */
export function elasticScale(
  blocks: readonly PlanBlock[],
  opts: ElasticOptions = {},
): ElasticScale {
  const from = opts.from ?? DAY_FROM;
  let to = opts.to ?? DAY_TO;
  if (to <= from) to = from + 60;
  const base = (opts.pxPerHour && opts.pxPerHour > 0 ? opts.pxPerHour : DEFAULT_ZOOM) / 60;
  const minPx = opts.minBlockPx && opts.minBlockPx > 0 ? opts.minBlockPx : 24;
  const inside = blocks.filter((b) => b.end > from && b.start < to && b.end > b.start);
  const cutSet = new Set<number>([from, to]);
  for (const b of inside) {
    cutSet.add(Math.max(from, b.start));
    cutSet.add(Math.min(to, b.end));
  }
  const cuts = [...cutSet].sort((a, b) => a - b);
  const segs: { a: number; b: number; y0: number; dens: number }[] = [];
  let y = 0;
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i] as number;
    const b = cuts[i + 1] as number;
    let dens = base;
    for (const blk of inside) {
      if (blk.start < b && blk.end > a) dens = Math.max(dens, minPx / (blk.end - blk.start));
    }
    segs.push({ a, b, y0: y, dens });
    y += (b - a) * dens;
  }
  const total = y;
  const yOf = (minute: number): number => {
    const m = clamp(minute, from, to);
    for (const s of segs) if (m <= s.b) return s.y0 + (m - s.a) * s.dens;
    return total;
  };
  const minOf = (py: number): number => {
    const v = clamp(py, 0, total);
    for (const s of segs) {
      if (v <= s.y0 + (s.b - s.a) * s.dens) return s.a + (v - s.y0) / s.dens;
    }
    return to;
  };
  const ticks = (step = 60) => {
    const out: { minute: number; y: number; hour: boolean }[] = [];
    for (let m = ceilTo(from, step); m <= to; m += step)
      out.push({ minute: m, y: yOf(m), hour: m % 60 === 0 });
    return out;
  };
  return { from, to, height: total, yOf, minOf, ticks };
}

/** Moves a block by whole drag steps, keeping its length and staying inside the day. */
export function moveBlock(
  b: { start: number; end: number },
  deltaMin: number,
  bounds: { from: number; to: number } = { from: 0, to: 1440 },
): { start: number; end: number } {
  const len = b.end - b.start;
  const start = clamp(
    snap(b.start + deltaMin),
    bounds.from,
    Math.max(bounds.from, bounds.to - len),
  );
  return { start, end: start + len };
}

/** Moves the bottom edge to `end` (snapped), leaving at least MIN_LENGTH and staying inside the day. */
export function resizeBlock(
  b: { start: number; end: number },
  end: number,
  bounds: { from: number; to: number } = { from: 0, to: 1440 },
): { start: number; end: number } {
  return {
    start: b.start,
    end: clamp(snap(end), b.start + MIN_LENGTH, Math.max(b.start + MIN_LENGTH, bounds.to)),
  };
}

/** A new block for a click at `minute`: start on the 15 minute grid, ADD_LENGTH long. */
export function addBlockAt(
  minute: number,
  bounds: { from: number; to: number } = { from: 0, to: 1440 },
): { start: number; end: number } {
  const start = clamp(
    Math.floor(minute / ADD_STEP) * ADD_STEP,
    bounds.from,
    bounds.to - ADD_LENGTH,
  );
  return { start, end: start + ADD_LENGTH };
}

/** "Plan my day": every flow block becomes a fixed one at the time it was shown. */
export function planMyDay(blocks: readonly PlanBlock[]): PlanBlock[] {
  return blocks.map((b) => (b.kind === 'flow' ? { ...b, kind: 'fixed' as const, late: false } : b));
}

/** Y of the now line, or null when `now` is outside the visible day. */
export function nowLineY(scale: ElasticScale, now: number): number | null {
  return now >= scale.from && now <= scale.to ? scale.yOf(now) : null;
}

/** Block under the now line. */
export function isCurrent(b: { start: number; end: number }, now: number): boolean {
  return now >= b.start && now < b.end;
}

/** 560 gives "9 h 20" in French and "9:20" in English (non-breaking spaces in French). */
export function formatClock(min: number, lang: 'fr' | 'en' = 'fr'): string {
  const m = Math.max(0, Math.round(min));
  const h = Math.floor(m / 60) % 24;
  const r = m % 60;
  const mm = r < 10 ? `0${r}` : String(r);
  if (lang === 'en') return `${h}:${mm}`;
  return r ? `${h}\u00a0h\u00a0${mm}` : `${h}\u00a0h`;
}

/** 90 gives "1 h 30", 45 gives "45 min". */
export function formatSpan(min: number, lang: 'fr' | 'en' = 'fr'): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m}\u00a0min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (lang === 'en') return r ? `${h}h ${r}m` : `${h}h`;
  return r ? `${h}\u00a0h\u00a0${r < 10 ? `0${r}` : r}` : `${h}\u00a0h`;
}
