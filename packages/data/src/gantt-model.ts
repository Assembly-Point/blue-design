/**
 * gantt-model.ts: the date arithmetic behind the Gantt chart, with no React.
 *
 * Context: Gantt.tsx draws tasks as bars on a timeline, with each task starting on a date and
 * lasting some days. This file works out where every bar goes, so the picture can be trusted and
 * tested without a screen.
 * What it implements: GanttTask (the input: title, start, end, progress), GanttBar (the output:
 * the day offset, the span in days and the progress), daysBetween (whole days between two dates),
 * ganttRange (the first start and last end, or null when there are no tasks), and ganttBars
 * (places each task on a timeline that begins at a given day).
 * Gotcha: ganttRange returns null for an empty list, so the chart can show its empty state.
 * GanttBar.offset counts days from the range start, and span is at least 1 day.
 */
/** Pure Gantt geometry: day offsets and bar spans. No React import. */
import { addDays, isoDate, parseIso } from './board-model';

export interface GanttTask {
  id: string;
  title: string;
  /** ISO start date, YYYY-MM-DD. */
  start: string;
  /** ISO end date, inclusive. Defaults to start. */
  end?: string;
  /** 0 to 1. */
  progress?: number;
  tone?: 'acc' | 'ok' | 'warn' | 'bad';
  /** Section header the task is grouped under. */
  section?: string;
  /** Id of the task this one is a subtask of. */
  parent?: string;
  /** Stages inside the bar (e.g. design, build, review). Days outside the task are clipped. */
  segments?: GanttSegment[];
}

/** A stage drawn inside a task's bar, from its own start to end (inclusive). */
export interface GanttSegment {
  title: string;
  /** ISO start date, YYYY-MM-DD. */
  start: string;
  /** ISO end date, inclusive. Defaults to start. */
  end?: string;
  tone?: NonNullable<GanttTask['tone']>;
}

export interface GanttBar {
  id: string;
  title: string;
  /** Column index of the first day, from the range start. */
  offset: number;
  /** Number of days covered, at least 1. */
  span: number;
  progress: number;
  tone: NonNullable<GanttTask['tone']>;
  /** Stages inside the bar; offset counts days from the bar's own first day. Empty when none. */
  segments: GanttBarSegment[];
}

export interface GanttBarSegment {
  title: string;
  tone: NonNullable<GanttTask['tone']>;
  /** Days from the bar's first day to the segment's first day. */
  offset: number;
  /** Number of days covered, at least 1. */
  span: number;
}

const DAY_MS = 86_400_000;

/** Whole days from `a` to `b`, ignoring time of day. */
export function daysBetween(a: Date, b: Date): number {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utc(b) - utc(a)) / DAY_MS);
}

/** Visible range: earliest start to latest end across tasks, inclusive. */
export function ganttRange(tasks: readonly GanttTask[]): { start: Date; days: number } | null {
  if (tasks.length === 0) return null;
  let min = Infinity;
  let max = -Infinity;
  for (const t of tasks) {
    const s = parseIso(t.start).getTime();
    const e = parseIso(t.end ?? t.start).getTime();
    if (s < min) min = s;
    if (e > max) max = e;
  }
  const start = new Date(min);
  const end = new Date(max);
  return { start, days: daysBetween(start, end) + 1 };
}

/** Which end of a bar a resize drags: its first day or its last day. */
export type BarEdge = 'start' | 'end';

/** Shift a task by whole days, keeping its length. Zero days returns the same task object. */
export function moveBar(task: GanttTask, days: number): GanttTask {
  const n = Math.round(days);
  if (n === 0 || !Number.isFinite(n)) return task;
  const next: GanttTask = { ...task, start: isoDate(addDays(parseIso(task.start), n)) };
  if (task.end) next.end = isoDate(addDays(parseIso(task.end), n));
  return next;
}

/** Drag one edge by whole days. The other edge stays put and the bar never shrinks below one day. */
export function resizeBar(task: GanttTask, edge: BarEdge, days: number): GanttTask {
  const n = Math.round(days);
  if (n === 0 || !Number.isFinite(n)) return task;
  const start = parseIso(task.start);
  const end = parseIso(task.end ?? task.start);
  if (edge === 'start') {
    const moved = addDays(start, n);
    return { ...task, start: isoDate(moved.getTime() > end.getTime() ? end : moved) };
  }
  const moved = addDays(end, n);
  return { ...task, end: isoDate(moved.getTime() < start.getTime() ? start : moved) };
}

export function ganttBars(tasks: readonly GanttTask[], rangeStart: Date): GanttBar[] {
  return tasks.map((t) => {
    const s = parseIso(t.start);
    const e = parseIso(t.end ?? t.start);
    const tone = t.tone ?? 'acc';
    return {
      id: t.id,
      title: t.title,
      offset: daysBetween(rangeStart, s),
      span: Math.max(1, daysBetween(s, e) + 1),
      progress: Math.min(1, Math.max(0, t.progress ?? 0)),
      tone,
      segments: barSegments(t.segments ?? [], s, e, tone),
    };
  });
}

/** Clips each stage to the bar's own days and drops stages that do not overlap it at all. */
function barSegments(
  segments: readonly GanttSegment[],
  barStart: Date,
  barEnd: Date,
  tone: NonNullable<GanttTask['tone']>,
): GanttBarSegment[] {
  const out: GanttBarSegment[] = [];
  for (const seg of segments) {
    const s = parseIso(seg.start);
    const e = parseIso(seg.end ?? seg.start);
    const from = s < barStart ? barStart : s;
    const to = e > barEnd ? barEnd : e;
    if (to < from) continue;
    out.push({
      title: seg.title,
      tone: seg.tone ?? tone,
      offset: daysBetween(barStart, from),
      span: daysBetween(from, to) + 1,
    });
  }
  return out;
}

/**
 * How many bars run on each day column: element i counts the bars whose days cover column i.
 * Columns past the last bar, or before the range start, are not counted.
 */
export function occupancy(bars: readonly GanttBar[], bucketCount: number): number[] {
  const counts = new Array<number>(Math.max(0, bucketCount)).fill(0);
  for (const bar of bars) {
    const from = Math.max(0, bar.offset);
    const to = Math.min(counts.length, bar.offset + bar.span);
    for (let i = from; i < to; i++) counts[i] = (counts[i] ?? 0) + 1;
  }
  return counts;
}

export interface GanttTick {
  /** Pixels from the left edge of the timeline. */
  offset: number;
  /** ISO date of the day, YYYY-MM-DD. */
  label: string;
}

/** Local YYYY-MM-DD, so a date never shifts by a day across time zones. */
function isoOf(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** ISO date (YYYY-MM-DD) of column `index` counted from the range start. */
export function ganttDayIso(start: Date, index: number): string {
  return isoOf(new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

/** Most ruler ticks ever drawn: ten years of weeks. A far-off end date would otherwise freeze the page. */
export const GANTT_MAX_TICKS = 520;

/** A tick every `stepDays` (7 by default) across the range, starting on the range start. */
export function ganttTicks(
  range: { start: Date; days: number },
  dayWidth: number,
  stepDays = 7,
): GanttTick[] {
  const ticks: GanttTick[] = [];
  // Past the cap, skip whole steps, so every tick still falls on the same weekday.
  const step = stepDays * Math.max(1, Math.ceil(range.days / (stepDays * GANTT_MAX_TICKS)));
  for (let day = 0; day < range.days; day += step) {
    const date = new Date(
      range.start.getFullYear(),
      range.start.getMonth(),
      range.start.getDate() + day,
    );
    ticks.push({ offset: day * dayWidth, label: isoOf(date) });
  }
  return ticks;
}

export type GanttZoom = 'day' | 'week' | 'month';

/** Zoom levels from the most detailed to the most compact. */
export const GANTT_ZOOMS: readonly GanttZoom[] = ['day', 'week', 'month'];

const PX_PER_DAY: Record<GanttZoom, number> = { day: 40, week: 16, month: 6 };

/** Pixels per day column at a zoom level. Strictly shrinks from day to month. */
export function pxPerDay(zoom: GanttZoom): number {
  return PX_PER_DAY[zoom];
}

/** Reads a zoom level from the URL, falling back to week for anything unknown. */
export function parseGanttZoom(value: string | null): GanttZoom {
  return (GANTT_ZOOMS as readonly string[]).includes(value ?? '') ? (value as GanttZoom) : 'week';
}

/** Widest a day column may get when zoomed in, in pixels. */
export const GANTT_MAX_DAY_PX = 80;

/** Pixels per day that fit the whole range into the visible width. Zero until the chart is measured. */
export function fitDayPx(visibleWidth: number, days: number): number {
  return visibleWidth > 0 && days > 0 ? visibleWidth / days : 0;
}

/** Clamps a day width between the fit width (the whole range stays visible) and the maximum. */
export function clampDayPx(px: number, fit: number): number {
  return Math.min(GANTT_MAX_DAY_PX, Math.max(fit, px));
}

/**
 * The scroll position that keeps the day under `anchorX` (pixels from the left of the scroller)
 * at the same spot after the day width changes from `fromPx` to `toPx`.
 */
export function anchoredScrollLeft(
  scrollLeft: number,
  anchorX: number,
  labelWidth: number,
  fromPx: number,
  toPx: number,
): number {
  const dayAtAnchor = (scrollLeft + anchorX - labelWidth) / fromPx;
  return dayAtAnchor * toPx + labelWidth - anchorX;
}

/**
 * The scroll position that puts the content pixel `x` about a third from the left of the viewport,
 * clamped to the scrollable range. It opens the timeline on today.
 */
export function thirdScrollLeft(x: number, viewWidth: number, contentWidth: number): number {
  const max = Math.max(0, contentWidth - viewWidth);
  return Math.min(max, Math.max(0, x - viewWidth / 3));
}

/** The preset zoom level whose day width is closest to `px` (compared on a log scale). */
export function zoomForPx(px: number): GanttZoom {
  let best: GanttZoom = GANTT_ZOOMS[0] ?? 'day';
  let bestDistance = Infinity;
  for (const zoom of GANTT_ZOOMS) {
    const distance = Math.abs(Math.log(px / PX_PER_DAY[zoom]));
    if (distance < bestDistance) {
      best = zoom;
      bestDistance = distance;
    }
  }
  return best;
}

/** Column index of today inside the range, or -1 when today is outside it. */
export function todayIndex(range: { start: Date; days: number }, today: Date): number {
  const day = daysBetween(range.start, today);
  return day < 0 || day >= range.days ? -1 : day;
}

/** Pixels from the left edge to today's column, or null when today is outside the range. */
export function ganttTodayOffset(
  range: { start: Date; days: number },
  today: Date,
  dayWidth: number,
): number | null {
  const day = daysBetween(range.start, today);
  if (day < 0 || day >= range.days) return null;
  return day * dayWidth;
}

/** One legend entry per distinct stage title across the bars, in first-seen order. */
export function segmentLegend(bars: readonly GanttBar[]): GanttBarSegment[] {
  const seen = new Map<string, GanttBarSegment>();
  for (const bar of bars) {
    for (const seg of bar.segments) {
      if (!seen.has(seg.title)) seen.set(seg.title, seg);
    }
  }
  return [...seen.values()];
}
