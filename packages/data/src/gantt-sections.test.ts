import { describe, expect, it } from 'vitest';
import type { GanttTask } from './gantt-model';
import {
  arrangeTasks,
  filterTasks,
  formatCollapsed,
  groupSections,
  nextInList,
  parseCollapsed,
  parseGanttSort,
  parseGanttTone,
  sortTasks,
  toggleSection,
} from './gantt-sections';

const tasks: GanttTask[] = [
  { id: 'a', title: 'Plan', start: '2026-03-02', section: 'Launch' },
  { id: 'b', title: 'Write copy', start: '2026-03-01', section: 'Launch', parent: 'a', tone: 'ok' },
  { id: 'c', title: 'Archive', start: '2026-03-05', end: '2026-03-06', tone: 'bad' },
  { id: 'd', title: 'Build', start: '2026-03-01', section: 'Work' },
];

describe('groupSections', () => {
  it('lists sections in the order they first appear, unsectioned tasks under the empty name', () => {
    const sections = groupSections(tasks);
    expect(sections.map((s) => s.name)).toEqual(['Launch', '', 'Work']);
    expect(sections[0]?.tasks.map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('sortTasks', () => {
  it('sorts by start date and keeps equal dates in their input order', () => {
    expect(sortTasks(tasks, 'start').map((t) => t.id)).toEqual(['b', 'd', 'a', 'c']);
  });

  it('sorts by end date, falling back to the start date', () => {
    expect(sortTasks(tasks, 'end').map((t) => t.id)).toEqual(['b', 'd', 'a', 'c']);
    const late = [...tasks, { id: 'e', title: 'Long', start: '2026-03-01', end: '2026-04-01' }];
    expect(sortTasks(late, 'end').at(-1)?.id).toBe('e');
  });

  it('sorts by title', () => {
    expect(sortTasks(tasks, 'title').map((t) => t.title)).toEqual([
      'Archive',
      'Build',
      'Plan',
      'Write copy',
    ]);
  });

  it('does not change the input array', () => {
    const copy = [...tasks];
    sortTasks(tasks, 'title');
    expect(tasks).toEqual(copy);
  });
});

describe('filterTasks', () => {
  it('returns every task when the text is blank and no tone is set', () => {
    expect(filterTasks(tasks, '  ')).toHaveLength(4);
  });

  it('matches titles case-insensitively', () => {
    expect(filterTasks(tasks, 'ARCH').map((t) => t.id)).toEqual(['c']);
  });

  it('keeps a parent when a subtask matches', () => {
    expect(filterTasks(tasks, 'copy').map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('filters by tone, where a task without a tone is accent', () => {
    expect(filterTasks(tasks, '', 'bad').map((t) => t.id)).toEqual(['c']);
    expect(filterTasks(tasks, '', 'acc').map((t) => t.id)).toEqual(['a', 'd']);
  });

  it('keeps the parent of a subtask that matches the tone', () => {
    expect(filterTasks(tasks, '', 'ok').map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('arrangeTasks', () => {
  it('places each subtask directly under its parent, one level deeper', () => {
    const rows = arrangeTasks([
      { id: 'p', title: 'Parent', start: '2026-01-01' },
      { id: 'q', title: 'Other', start: '2026-01-02' },
      { id: 'c', title: 'Child', start: '2026-01-03', parent: 'p' },
      { id: 'g', title: 'Grandchild', start: '2026-01-04', parent: 'c' },
    ]);
    expect(rows.map((r) => [r.task.id, r.depth])).toEqual([
      ['p', 0],
      ['c', 1],
      ['g', 2],
      ['q', 0],
    ]);
  });

  it('treats a task whose parent is missing as a root', () => {
    const rows = arrangeTasks([{ id: 'x', title: 'X', start: '2026-01-01', parent: 'gone' }]);
    expect(rows).toEqual([
      { task: { id: 'x', title: 'X', start: '2026-01-01', parent: 'gone' }, depth: 0 },
    ]);
  });

  it('lists every task even when two parents point at each other', () => {
    const rows = arrangeTasks([
      { id: 'a', title: 'A', start: '2026-01-01', parent: 'b' },
      { id: 'b', title: 'B', start: '2026-01-01', parent: 'a' },
    ]);
    expect(rows).toHaveLength(2);
  });
});

describe('collapse and URL helpers', () => {
  it('toggles a section in and out of the collapsed list without mutating it', () => {
    const start: string[] = [];
    const closed = toggleSection(start, 'Launch');
    expect(closed).toEqual(['Launch']);
    expect(toggleSection(closed, 'Launch')).toEqual([]);
    expect(start).toEqual([]);
  });

  it('cycles through a list and wraps around', () => {
    expect(nextInList(['a', 'b'] as const, 'b')).toBe('a');
  });

  it('falls back to the default sort and tone for unknown URL values', () => {
    expect(parseGanttSort('nope')).toBe('start');
    expect(parseGanttSort('title')).toBe('title');
    expect(parseGanttTone(null)).toBe('all');
    expect(parseGanttTone('warn')).toBe('warn');
  });
});

describe('collapsed sections in the URL', () => {
  it('round-trips names, including the unnamed section', () => {
    const list = ['Cuisine', 'Salon, cave', ''];
    expect(parseCollapsed(formatCollapsed(list))).toEqual(list);
  });

  it('reads no fold from an absent or empty parameter', () => {
    expect(parseCollapsed(null)).toEqual([]);
    expect(formatCollapsed([])).toBe('');
  });
});
