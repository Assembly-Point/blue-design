/**
 * gantt-sections.ts: sections, sort, filter and subtasks for the Gantt, with no React.
 *
 * Context: Gantt.tsx draws one row per task. Tasks can belong to a named section and can be
 * subtasks of another task. This file decides which tasks show, in what order, and under which
 * section header, so the rules can be tested without a screen.
 * What it implements: groupSections (tasks by section, in first-seen order), sortTasks (stable
 * sort by start, end or title), filterTasks (title text and tone; a parent stays when a child
 * matches), arrangeTasks (each subtask directly under its parent, indented), and the collapse
 * list helpers.
 * Gotcha: a task whose parent is not in the list is a root, so filtering never orphans a child.
 */
import type { GanttTask } from './gantt-model';

export type GanttTone = NonNullable<GanttTask['tone']>;
export type GanttSort = 'start' | 'end' | 'title';
export type GanttToneFilter = 'all' | GanttTone;

export const GANTT_SORTS: readonly GanttSort[] = ['start', 'end', 'title'];
export const GANTT_TONES: readonly GanttToneFilter[] = ['all', 'acc', 'ok', 'warn', 'bad'];

export interface GanttSection {
  /** Section name, or '' for tasks without a section. */
  name: string;
  tasks: GanttTask[];
}

/** One row of the chart: a task and how many ancestors it has inside the list. */
export interface GanttRow {
  task: GanttTask;
  depth: number;
}

/** Tasks grouped by section, in the order each section first appears. */
export function groupSections(tasks: readonly GanttTask[]): GanttSection[] {
  const groups = new Map<string, GanttTask[]>();
  for (const task of tasks) {
    const name = task.section ?? '';
    const list = groups.get(name);
    if (list) list.push(task);
    else groups.set(name, [task]);
  }
  return [...groups].map(([name, list]) => ({ name, tasks: list }));
}

/** Stable sort by start date, end date or title. Returns a new array. */
export function sortTasks(tasks: readonly GanttTask[], key: GanttSort): GanttTask[] {
  if (key === 'title') return [...tasks].sort((a, b) => a.title.localeCompare(b.title));
  const date = (task: GanttTask) => (key === 'end' ? (task.end ?? task.start) : task.start);
  return [...tasks].sort((a, b) => {
    const da = date(a);
    const db = date(b);
    return da < db ? -1 : da > db ? 1 : 0;
  });
}

/**
 * Keeps the tasks whose title contains `query` (case-insensitive) and whose tone is `tone` (when
 * given). A task that matches keeps all its ancestors, so a matching subtask stays under its parent.
 */
export function filterTasks(
  tasks: readonly GanttTask[],
  query: string,
  tone: GanttToneFilter = 'all',
): GanttTask[] {
  const needle = query.trim().toLowerCase();
  if (!needle && tone === 'all') return [...tasks];
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const keep = new Set<string>();
  for (const task of tasks) {
    const titleOk = !needle || task.title.toLowerCase().includes(needle);
    const toneOk = tone === 'all' || (task.tone ?? 'acc') === tone;
    if (!titleOk || !toneOk) continue;
    let current: GanttTask | undefined = task;
    while (current && !keep.has(current.id)) {
      keep.add(current.id);
      current = current.parent ? byId.get(current.parent) : undefined;
    }
  }
  return tasks.filter((task) => keep.has(task.id));
}

/**
 * Puts each subtask directly under its parent, one level deeper. Siblings keep their input order.
 * A task whose parent is missing from the list is a root; a parent cycle still lists every task.
 */
export function arrangeTasks(tasks: readonly GanttTask[]): GanttRow[] {
  const ids = new Set(tasks.map((task) => task.id));
  const children = new Map<string, GanttTask[]>();
  const roots: GanttTask[] = [];
  for (const task of tasks) {
    if (task.parent && task.parent !== task.id && ids.has(task.parent)) {
      const list = children.get(task.parent);
      if (list) list.push(task);
      else children.set(task.parent, [task]);
    } else {
      roots.push(task);
    }
  }
  const rows: GanttRow[] = [];
  const seen = new Set<string>();
  const visit = (task: GanttTask, depth: number) => {
    if (seen.has(task.id)) return;
    seen.add(task.id);
    rows.push({ task, depth });
    for (const child of children.get(task.id) ?? []) visit(child, depth + 1);
  };
  for (const root of roots) visit(root, 0);
  for (const task of tasks) visit(task, 0);
  return rows;
}

/** Flips one section between open and collapsed. Returns a new list. */
export function toggleSection(collapsed: readonly string[], name: string): string[] {
  return collapsed.includes(name)
    ? collapsed.filter((item) => item !== name)
    : [...collapsed, name];
}

/** Stands for the unnamed section in the URL, where an empty item would vanish. */
const NO_SECTION = '%00';

/** Reads the folded section names from the `collapsed` URL parameter. */
export function parseCollapsed(value: string | null): string[] {
  if (!value) return [];
  return value.split(',').map((item) => (item === NO_SECTION ? '' : decodeURIComponent(item)));
}

/** Writes folded section names for the `collapsed` URL parameter; empty when none are folded. */
export function formatCollapsed(list: readonly string[]): string {
  return list.map((name) => (name === '' ? NO_SECTION : encodeURIComponent(name))).join(',');
}

/** Cycles to the next value of a list, wrapping around. */
export function nextInList<T>(list: readonly T[], current: T): T {
  const index = list.indexOf(current);
  return list[(index + 1) % list.length] as T;
}

/** Reads the sort key from the URL, falling back to start for anything unknown. */
export function parseGanttSort(value: string | null): GanttSort {
  return (GANTT_SORTS as readonly string[]).includes(value ?? '') ? (value as GanttSort) : 'start';
}

/** Reads the tone filter from the URL, falling back to all for anything unknown. */
export function parseGanttTone(value: string | null): GanttToneFilter {
  return (GANTT_TONES as readonly string[]).includes(value ?? '')
    ? (value as GanttToneFilter)
    : 'all';
}
