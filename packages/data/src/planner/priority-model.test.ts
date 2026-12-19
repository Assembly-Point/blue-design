import { describe, expect, it } from 'vitest';
import {
  axisText,
  levelOf,
  nextAction,
  PRIORITY_AXES,
  priorityScore,
  type RankTask,
  reorderPlan,
} from './priority-model';

describe('priorityScore', () => {
  it('stays inside 0..10 and rises with each axis', () => {
    expect(priorityScore({ impact: 0, urgency: 0, ease: 0 })).toBe(0);
    expect(priorityScore({ impact: 5, urgency: 4, ease: 10 })).toBe(10);
    const base = priorityScore({ impact: 2, urgency: 1, ease: 4 });
    expect(priorityScore({ impact: 3, urgency: 1, ease: 4 })).toBeGreaterThan(base);
    expect(priorityScore({ impact: 2, urgency: 2, ease: 4 })).toBeGreaterThan(base);
    expect(priorityScore({ impact: 2, urgency: 1, ease: 5 })).toBeGreaterThan(base);
  });

  it('maps scores to levels', () => {
    expect(levelOf(0).id).toBe('none');
    expect(levelOf(4.5).id).toBe('mid');
    expect(levelOf(9).id).toBe('critical');
  });

  it('names axis values', () => {
    const [impact, urgency] = PRIORITY_AXES;
    expect(axisText(impact!, 5, 'fr')).toBe('Majeur');
    expect(axisText(urgency!, 0, 'en')).toBe('None');
  });
});

describe('nextAction', () => {
  const t = (id: string, priority: number, day?: string, done = false): RankTask => ({
    id,
    priority,
    day,
    done,
  });

  it('prefers late work over a better task today', () => {
    const r = nextAction([t('today', 9, '2026-12-19'), t('late', 2, '2026-12-17')], '2026-12-19');
    expect(r).toMatchObject({ from: 'late', task: { id: 'late' } });
  });

  it('then today, then the best unplanned, skipping finished work', () => {
    const tasks = [t('a', 3), t('b', 8), t('c', 5, '2026-12-19'), t('d', 9, '2026-12-19', true)];
    expect(nextAction(tasks, '2026-12-19')).toMatchObject({ from: 'today', task: { id: 'c' } });
    expect(
      nextAction(
        tasks.filter((x) => x.id !== 'c'),
        '2026-12-19',
      ),
    ).toMatchObject({
      from: 'backlog',
      task: { id: 'b' },
    });
    expect(nextAction([], '2026-12-19')).toBeNull();
  });
});

describe('reorderPlan', () => {
  const list = [
    { id: 'a', ord: 1024 },
    { id: 'b', ord: 2048 },
    { id: 'c', ord: 3072 },
  ];

  it('changes only the moved item, at the midpoint of its neighbours', () => {
    expect(reorderPlan(list, 'c', 1)).toEqual([{ id: 'c', ord: 1536 }]);
    expect(reorderPlan(list, 'a', 2)).toEqual([{ id: 'a', ord: 4096 }]);
    expect(reorderPlan(list, 'c', 0)).toEqual([{ id: 'c', ord: 0 }]);
  });

  it('returns nothing when the order is unchanged', () => {
    expect(reorderPlan(list, 'b', 1)).toEqual([]);
    expect(reorderPlan(list, 'zz', 1)).toEqual([]);
  });

  it('renumbers the list when a neighbour has no order', () => {
    const out = reorderPlan([{ id: 'a' }, { id: 'b', ord: 5 }, { id: 'c' }], 'c', 0);
    expect(out.map((o) => o.id)).toEqual(['c', 'a', 'b']);
    expect(out.map((o) => o.ord)).toEqual([1024, 2048, 3072]);
  });
});
