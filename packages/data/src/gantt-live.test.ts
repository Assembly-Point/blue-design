import { describe, expect, it } from 'vitest';
import { keepRowOrder, liveState, sortLiveRows, windowLiveRows } from './gantt-live';
import type { GanttTask } from './gantt-model';

const TODAY = '2026-12-18';

// Ten tasks: 3 running, 2 waiting, 5 finished (ends 12-01 .. 12-15, the newest is id f5).
const FIXTURE: GanttTask[] = [
  { id: 'f1', title: 'F1', start: '2026-12-01', end: '2026-12-01' },
  { id: 'w1', title: 'W1', start: '2026-12-20', end: '2026-12-22' },
  { id: 'r1', title: 'R1', start: '2026-12-16', end: '2026-12-19', progress: 0.4 },
  { id: 'f2', title: 'F2', start: '2026-12-02', end: '2026-12-05', progress: 1 },
  { id: 'r2', title: 'R2', start: '2026-12-18', end: '2026-12-18', progress: 0 },
  { id: 'f3', title: 'F3', start: '2026-12-10', end: '2026-12-11' },
  { id: 'w2', title: 'W2', start: '2026-12-25', end: '2026-12-25' },
  { id: 'f4', title: 'F4', start: '2026-12-12', end: '2026-12-13' },
  { id: 'r3', title: 'R3', start: '2026-12-17', end: '2026-12-30' },
  { id: 'f5', title: 'F5', start: '2026-12-14', end: '2026-12-15' },
];

const byId = (id: string): GanttTask => {
  const task = FIXTURE.find((item) => item.id === id);
  if (!task) throw new Error('no fixture ' + id);
  return task;
};

describe('liveState', () => {
  it('classifies running, waiting and finished against today', () => {
    expect(liveState(byId('r1'), TODAY)).toBe('running');
    expect(liveState(byId('w1'), TODAY)).toBe('waiting');
    expect(liveState(byId('f1'), TODAY)).toBe('finished');
  });

  it('treats progress 1 as finished even when the task still runs today', () => {
    const done = { id: 'd', title: 'D', start: '2026-12-10', end: '2026-12-30', progress: 1 };
    expect(liveState(done, TODAY)).toBe('finished');
  });
});

describe('sortLiveRows', () => {
  it('puts the three running rows first, in start order', () => {
    const ids = sortLiveRows(FIXTURE, TODAY, 'start').map((task) => task.id);
    expect(ids.slice(0, 3)).toEqual(['r1', 'r3', 'r2']);
    expect(ids).toHaveLength(10);
  });

  it('keeps the reader sort order inside the rest', () => {
    const ids = sortLiveRows(FIXTURE, TODAY, 'end').map((task) => task.id);
    expect(ids.slice(3)).toEqual(['f1', 'f2', 'f3', 'f4', 'f5', 'w1', 'w2']);
  });
});

describe('windowLiveRows', () => {
  it('keeps all running and waiting rows and the newest N finished rows', () => {
    const { rows, hidden } = windowLiveRows(FIXTURE, TODAY, 2);
    const ids = rows.map((task) => task.id);
    expect(ids).toEqual(['w1', 'r1', 'r2', 'w2', 'f4', 'r3', 'f5']);
    expect(hidden).toBe(3);
  });

  it('shows every finished row when the limit is larger than the count', () => {
    const { rows, hidden } = windowLiveRows(FIXTURE, TODAY, 50);
    expect(rows).toHaveLength(10);
    expect(hidden).toBe(0);
  });

  it('hides all finished rows at limit 0 and keeps the live ones', () => {
    const { rows, hidden } = windowLiveRows(FIXTURE, TODAY, 0);
    expect(rows.map((task) => task.id)).toEqual(['w1', 'r1', 'r2', 'w2', 'r3']);
    expect(hidden).toBe(5);
  });

  it('reveals more finished rows when the limit grows (show N more)', () => {
    const first = windowLiveRows(FIXTURE, TODAY, 2).rows.length;
    const more = windowLiveRows(FIXTURE, TODAY, 4);
    expect(more.rows.length).toBe(first + 2);
    expect(more.hidden).toBe(1);
  });
});

describe('keepRowOrder', () => {
  it('keeps previous positions when a waiting row starts running', () => {
    const before = ['f1', 'w1', 'r1'];
    const started = FIXTURE.map((task) =>
      task.id === 'w1' ? { ...task, start: '2026-12-18', end: '2026-12-22' } : task,
    );
    const ids = keepRowOrder(before, started.slice(0, 3)).map((task) => task.id);
    expect(ids).toEqual(['f1', 'w1', 'r1']);
  });

  it('takes the edited dates from the fresh rows', () => {
    const edited = { ...byId('w1'), end: '2027-01-05' };
    const [row] = keepRowOrder(['w1'], [edited]);
    expect(row?.end).toBe('2027-01-05');
  });

  it('drops removed ids and appends new ones at the end', () => {
    const fresh = [byId('f1'), { id: 'new', title: 'N', start: TODAY }];
    const ids = keepRowOrder(['gone', 'f1'], fresh).map((task) => task.id);
    expect(ids).toEqual(['f1', 'new']);
  });
});
