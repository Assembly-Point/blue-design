/** Pure Gantt geometry: day offsets and bar spans. No React import. */
import { parseIso } from './board-model';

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

export function ganttBars(tasks: readonly GanttTask[], rangeStart: Date): GanttBar[] {
  return tasks.map((t) => {
    const s = parseIso(t.start);
    const e = parseIso(t.end ?? t.start);
    return {
      id: t.id,
      title: t.title,
      offset: daysBetween(rangeStart, s),
      span: Math.max(1, daysBetween(s, e) + 1),
      progress: Math.min(1, Math.max(0, t.progress ?? 0)),
      tone: t.tone ?? 'acc',
    };
  });
}
