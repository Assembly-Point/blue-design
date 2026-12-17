import { describe, expect, it } from 'vitest';
import { type GanttTask, ganttBars, ganttRange } from './gantt-model';

const tasks: GanttTask[] = [
  { id: 'a', title: 'Design', start: '2026-01-05', end: '2026-01-09', progress: 0.5 },
  { id: 'b', title: 'Build', start: '2026-01-08', end: '2026-01-20', tone: 'ok' },
  { id: 'c', title: 'Ship', start: '2026-01-21', progress: 2 },
];

describe('ganttRange', () => {
  it('is null without tasks', () => {
    expect(ganttRange([])).toBeNull();
  });

  it('spans earliest start to latest end, inclusive', () => {
    const range = ganttRange(tasks);
    expect(range?.start.getFullYear()).toBe(2026);
    expect(range?.start.getMonth()).toBe(0);
    expect(range?.start.getDate()).toBe(5);
    // 5 January to 21 January is 17 days inclusive.
    expect(range?.days).toBe(17);
  });

  it('counts a task without end as one day', () => {
    expect(ganttRange([{ id: 'x', title: 'One', start: '2026-03-01' }])?.days).toBe(1);
  });
});

describe('ganttBars', () => {
  const range = ganttRange(tasks);
  const bars = ganttBars(tasks, range?.start ?? new Date(2026, 0, 1));

  it('places each bar at its day offset from the range start', () => {
    expect(bars.map((b) => b.offset)).toEqual([0, 3, 16]);
  });

  it('covers the inclusive number of days, never less than one', () => {
    expect(bars.map((b) => b.span)).toEqual([5, 13, 1]);
  });

  it('clamps progress to 0..1 and defaults progress and tone', () => {
    expect(bars[0]?.progress).toBe(0.5);
    expect(bars[2]?.progress).toBe(1);
    expect(bars[1]?.tone).toBe('ok');
    expect(bars[0]?.tone).toBe('acc');
  });

  it('keeps the task id and title', () => {
    expect(bars[1]).toMatchObject({ id: 'b', title: 'Build' });
  });
});
