/**
 * gantt-live.ts: which rows a live Gantt shows, and in what order, with no React.
 *
 * Context: on a live schedule, tasks that are running today matter most, finished ones pile up,
 * and waiting ones are many. Gantt.tsx passes its rows through this file so the rules can be
 * tested without a screen.
 * What it implements: liveState (running, waiting or finished on a given day), sortLiveRows
 * (running rows first, the rest in the reader's sort order), windowLiveRows (keeps every running
 * and waiting row, and only the most recent N finished rows) and keepRowOrder (keeps the order
 * rows already had, so a row that starts or ends does not jump while the reader works on it).
 * Gotcha: a task counts as finished when its progress is 1 or its end is before today. Dates are
 * ISO strings (YYYY-MM-DD), so plain string comparison orders them correctly.
 */
import type { GanttTask } from './gantt-model';
import { type GanttSort, sortTasks } from './gantt-sections';

export type GanttLiveState = 'running' | 'waiting' | 'finished';

/** Whether a task is running, still to come, or done on the ISO day `today`. */
export function liveState(task: GanttTask, today: string): GanttLiveState {
  const end = task.end ?? task.start;
  if ((task.progress ?? 0) >= 1 || end < today) return 'finished';
  if (task.start > today) return 'waiting';
  return 'running';
}

/** Running rows first, then the rest. Each group keeps the reader's sort order. */
export function sortLiveRows(
  tasks: readonly GanttTask[],
  today: string,
  sort: GanttSort = 'start',
): GanttTask[] {
  const sorted = sortTasks(tasks, sort);
  const running = sorted.filter((task) => liveState(task, today) === 'running');
  const rest = sorted.filter((task) => liveState(task, today) !== 'running');
  return [...running, ...rest];
}

/**
 * Keeps every running and waiting row, and only the `finishedLimit` finished rows that ended most
 * recently. Rows keep the order they arrive in. `hidden` counts the finished rows left out.
 */
export function windowLiveRows(
  rows: readonly GanttTask[],
  today: string,
  finishedLimit: number,
): { rows: GanttTask[]; hidden: number } {
  const finished = rows.filter((task) => liveState(task, today) === 'finished');
  const newestFirst = [...finished].sort((a, b) => {
    const ea = a.end ?? a.start;
    const eb = b.end ?? b.start;
    if (ea !== eb) return ea > eb ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  const keep = new Set(newestFirst.slice(0, Math.max(0, finishedLimit)).map((task) => task.id));
  const out = rows.filter((task) => liveState(task, today) !== 'finished' || keep.has(task.id));
  return { rows: out, hidden: finished.length - keep.size };
}

/**
 * Orders `rows` by `prevIds` where those ids still exist, then appends the new ids in their own
 * order. Task objects are taken from `rows`, so edited dates still show. Use it to freeze the row
 * order while the data changes under the reader.
 */
export function keepRowOrder(prevIds: readonly string[], rows: readonly GanttTask[]): GanttTask[] {
  const byId = new Map(rows.map((task) => [task.id, task]));
  const out: GanttTask[] = [];
  const placed = new Set<string>();
  for (const id of prevIds) {
    const task = byId.get(id);
    if (task && !placed.has(id)) {
      out.push(task);
      placed.add(id);
    }
  }
  for (const task of rows) {
    if (!placed.has(task.id)) out.push(task);
  }
  return out;
}
