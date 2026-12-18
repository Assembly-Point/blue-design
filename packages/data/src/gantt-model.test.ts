import { describe, expect, it } from 'vitest';
import {
  GANTT_MAX_TICKS,
  type GanttSegment,
  type GanttTask,
  ganttBars,
  ganttRange,
  ganttTicks,
  ganttTodayOffset,
  moveBar,
  occupancy,
  parseGanttZoom,
  pxPerDay,
  resizeBar,
  segmentLegend,
  todayIndex,
} from './gantt-model';

describe('occupancy', () => {
  const bar = (id: string, offset: number, span: number) => ({
    id,
    title: id,
    offset,
    span,
    progress: 0,
    tone: 'acc' as const,
    segments: [],
  });

  it('counts two overlapping bars as 2 in the overlap and 1 outside it', () => {
    // a covers columns 0-3, b covers columns 2-5 (overlap: 2 and 3).
    const counts = occupancy([bar('a', 0, 4), bar('b', 2, 4)], 6);
    expect(counts).toEqual([1, 1, 2, 2, 1, 1]);
  });

  it('is all zeros with no bars', () => {
    expect(occupancy([], 3)).toEqual([0, 0, 0]);
  });

  it('ignores columns past the range end', () => {
    expect(occupancy([bar('a', 1, 10)], 3)).toEqual([0, 1, 1]);
  });

  it('is empty for a zero-column range', () => {
    expect(occupancy([bar('a', 0, 2)], 0)).toEqual([]);
  });
});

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
    expect(range?.start.getMonth()).toBe(0);
    expect(range?.start.getDate()).toBe(5);
    // 5 January to 21 January is 17 days inclusive.
    expect(range?.days).toBe(17);
  });

  it('counts a task without end as one day', () => {
    expect(ganttRange([{ id: 'x', title: 'One', start: '2026-03-01' }])?.days).toBe(1);
  });
});

describe('moveBar', () => {
  const task: GanttTask = { id: 'a', title: 'Design', start: '2026-01-05', end: '2026-01-09' };

  it('shifts both dates by whole days and keeps the length', () => {
    expect(moveBar(task, 3)).toMatchObject({ start: '2026-01-08', end: '2026-01-12' });
    expect(moveBar(task, -5)).toMatchObject({ start: '2025-12-31', end: '2026-01-04' });
  });

  it('is a no-op for zero days, returning the same task', () => {
    expect(moveBar(task, 0)).toBe(task);
  });

  it('moves a task without end and keeps it without end', () => {
    expect(moveBar({ id: 'x', title: 'One', start: '2026-03-01' }, 2)).toEqual({
      id: 'x',
      title: 'One',
      start: '2026-03-03',
    });
  });
});

describe('resizeBar', () => {
  const task: GanttTask = { id: 'a', title: 'Design', start: '2026-01-05', end: '2026-01-09' };

  it('moves the end edge and keeps the start', () => {
    expect(resizeBar(task, 'end', 2)).toMatchObject({ start: '2026-01-05', end: '2026-01-11' });
    expect(resizeBar(task, 'end', -2)).toMatchObject({ start: '2026-01-05', end: '2026-01-07' });
  });

  it('moves the start edge and keeps the end', () => {
    expect(resizeBar(task, 'start', 2)).toMatchObject({ start: '2026-01-07', end: '2026-01-09' });
    expect(resizeBar(task, 'start', -1)).toMatchObject({ start: '2026-01-04', end: '2026-01-09' });
  });

  it('never makes the end come before the start', () => {
    expect(resizeBar(task, 'end', -10)).toMatchObject({ start: '2026-01-05', end: '2026-01-05' });
    expect(resizeBar(task, 'start', 10)).toMatchObject({ start: '2026-01-09', end: '2026-01-09' });
  });

  it('is a no-op for zero days, returning the same task', () => {
    expect(resizeBar(task, 'start', 0)).toBe(task);
    expect(resizeBar(task, 'end', 0)).toBe(task);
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

describe('ganttTicks', () => {
  const range = { start: new Date(2026, 0, 5), days: 21 };

  it('puts a tick every 7 days, with an ISO date label', () => {
    expect(ganttTicks(range, 24)).toEqual([
      { offset: 0, label: '2026-01-05' },
      { offset: 7 * 24, label: '2026-01-12' },
      { offset: 14 * 24, label: '2026-01-19' },
    ]);
  });

  it('returns no ticks for an empty range', () => {
    expect(ganttTicks({ start: new Date(2026, 0, 5), days: 0 }, 24)).toEqual([]);
  });

  it('caps the ticks of a range that runs for centuries, still on the same weekday', () => {
    const ticks = ganttTicks({ start: new Date(2020, 0, 1), days: 357_000 }, 1);
    expect(ticks.length).toBeGreaterThan(GANTT_MAX_TICKS / 2);
    expect(ticks.length).toBeLessThanOrEqual(GANTT_MAX_TICKS);
    expect(ticks.every((tick) => tick.offset % 7 === 0)).toBe(true);
  });

  it('keeps every week up to the cap', () => {
    const ticks = ganttTicks({ start: new Date(2020, 0, 1), days: 7 * GANTT_MAX_TICKS }, 1);
    expect(ticks).toHaveLength(GANTT_MAX_TICKS);
    expect(ticks[1]?.offset).toBe(7);
  });
});

describe('ganttTodayOffset', () => {
  const range = { start: new Date(2026, 0, 5), days: 21 };

  it('places the today line at its day column inside the range', () => {
    expect(ganttTodayOffset(range, new Date(2026, 0, 8, 15), 24)).toBe(3 * 24);
  });

  it('is null when today is outside the range', () => {
    expect(ganttTodayOffset(range, new Date(2026, 0, 4), 24)).toBeNull();
    expect(ganttTodayOffset(range, new Date(2026, 0, 26), 24)).toBeNull();
  });
});

describe('zoom', () => {
  it('shrinks the day column from day to week to month', () => {
    expect(pxPerDay('day')).toBeGreaterThan(pxPerDay('week'));
    expect(pxPerDay('week')).toBeGreaterThan(pxPerDay('month'));
  });

  it('reads a known zoom from the URL and falls back to week', () => {
    expect(parseGanttZoom('day')).toBe('day');
    expect(parseGanttZoom('month')).toBe('month');
    expect(parseGanttZoom('galaxy')).toBe('week');
    expect(parseGanttZoom(null)).toBe('week');
  });
});

describe('todayIndex', () => {
  const r = { start: new Date(2026, 0, 5), days: 17 };

  it('returns the column of today inside the range', () => {
    expect(todayIndex(r, new Date(2026, 0, 9))).toBe(4);
  });

  it('is -1 when today is outside the range', () => {
    expect(todayIndex(r, new Date(2026, 0, 4))).toBe(-1);
    expect(todayIndex(r, new Date(2026, 0, 22))).toBe(-1);
  });
});

describe('ganttBars segments', () => {
  const rangeStart = new Date(2026, 0, 1);
  const task: GanttTask = {
    id: 'a',
    title: 'Shoot',
    start: '2026-01-05',
    end: '2026-01-14',
    segments: [
      { title: 'Sort', start: '2026-01-05', end: '2026-01-06', tone: 'ok' },
      { title: 'Edit', start: '2026-01-07', end: '2026-01-14' },
      { title: 'Early', start: '2025-12-28', end: '2026-01-04' },
    ],
  };

  it('gives a task without segments an empty list and one bar as before', () => {
    const [bar] = ganttBars(
      [{ id: 'b', title: 'Plain', start: '2026-01-02', end: '2026-01-03' }],
      rangeStart,
    );
    expect(bar).toMatchObject({ offset: 1, span: 2, segments: [] });
  });

  it('sizes each stage in days, relative to the bar start', () => {
    const [bar] = ganttBars([task], rangeStart);
    expect(bar?.segments).toEqual([
      { title: 'Sort', tone: 'ok', offset: 0, span: 2 },
      { title: 'Edit', tone: 'acc', offset: 2, span: 8 },
    ]);
  });

  it('clips a stage that starts before the task and drops one outside it', () => {
    const early: GanttSegment = { title: 'Early', start: '2025-12-28', end: '2026-01-04' };
    const late: GanttSegment = { title: 'Late', start: '2026-01-20', end: '2026-01-25' };
    const [clipped] = ganttBars(
      [{ id: 'c', title: 'Span', start: '2025-12-30', end: '2026-01-02', segments: [early, late] }],
      rangeStart,
    );
    expect(clipped?.segments).toEqual([{ title: 'Early', tone: 'acc', offset: 0, span: 4 }]);
  });
});

describe('segmentLegend', () => {
  it('lists each stage title once, across bars, with its tone', () => {
    const bars = ganttBars(
      [
        {
          id: 'a',
          title: 'A',
          start: '2026-01-01',
          end: '2026-01-04',
          segments: [
            { title: 'Build', start: '2026-01-01', end: '2026-01-02', tone: 'warn' },
            { title: 'Test', start: '2026-01-03', end: '2026-01-04' },
          ],
        },
        {
          id: 'b',
          title: 'B',
          start: '2026-01-01',
          end: '2026-01-02',
          segments: [{ title: 'Build', start: '2026-01-01', end: '2026-01-02', tone: 'bad' }],
        },
        { id: 'c', title: 'C', start: '2026-01-01', end: '2026-01-02' },
      ],
      new Date(2026, 0, 1),
    );
    expect(segmentLegend(bars)).toEqual([
      { title: 'Build', tone: 'warn', offset: 0, span: 2 },
      { title: 'Test', tone: 'acc', offset: 2, span: 2 },
    ]);
  });
});
