import { describe, expect, it } from 'vitest';
import { FIELDS, TASKS } from '../farm/domain';
import { boardItems, farmMap, isoOn, progressAt, scheduleTasks, seasonItems } from './seasonModel';

describe('progressAt', () => {
  it('is 0 before a window, 1 after it, and a share inside it', () => {
    expect(progressAt('2026-08-01', '2026-08-10', '2026-07-24')).toBe(0);
    expect(progressAt('2026-07-01', '2026-07-10', '2026-07-24')).toBe(1);
    expect(progressAt('2026-07-20', '2026-07-29', '2026-07-24')).toBe(0.5);
  });
});

describe('boardItems', () => {
  it('has one card per task, in its own stage column', () => {
    const items = boardItems('en');
    expect(items).toHaveLength(TASKS.length);
    for (const t of TASKS) expect(items.find((i) => i.id === t.id)?.column).toBe(t.stage);
  });

  it('carries the dogfooding joke in both languages, assigned to Biscuit in review', () => {
    const task = TASKS.find((t) => t.tags.includes('dogfooding'));
    expect(task?.owner).toBe('Biscuit');
    expect(boardItems('fr').find((i) => i.id === task?.id)?.title).toContain('Biscuit');
    expect(boardItems('en').find((i) => i.id === task?.id)?.title).toContain('Dog food');
  });
});

describe('scheduleTasks', () => {
  const labels = { harvest: 'H', pies: 'P', market: 'M', marketName: 'Market' };

  it('plans one harvest window per field', () => {
    const harvest = scheduleTasks('en', labels).filter((t) => t.section === 'H');
    expect(harvest).toHaveLength(FIELDS.length);
    for (const t of harvest) expect(t.end && t.end >= t.start).toBe(true);
  });

  it('marks a finished window done and an upcoming one at zero', () => {
    const tasks = scheduleTasks('en', labels);
    expect(tasks.find((t) => t.id === 'h-f6')?.progress).toBe(0);
    expect(tasks.find((t) => t.id === 'bk1')?.progress).toBeGreaterThan(0);
  });

  it('brackets today: some work is already past and some is still ahead', () => {
    const now = new Date(2026, 11, 18, 12);
    const today = isoOn(now);
    const tasks = scheduleTasks('en', labels, now);
    const starts = tasks.map((t) => t.start);
    const ends = tasks.map((t) => t.end ?? t.start);
    expect(starts.some((s) => s < today)).toBe(true);
    expect(ends.some((e) => e > today)).toBe(true);
    expect(tasks.some((t) => t.progress === 1)).toBe(true);
    expect(tasks.some((t) => t.progress === 0)).toBe(true);
  });

  it('plans the market on Saturdays, starting today or the next one', () => {
    const now = new Date(2026, 11, 18, 12); // a Friday
    const markets = scheduleTasks('en', labels, now).filter((t) => t.section === 'M');
    expect(markets.map((t) => t.start)).toEqual(['2026-12-19', '2026-12-26', '2027-01-02']);
  });
});

describe('seasonItems', () => {
  it('opens and closes every harvest window on the calendar', () => {
    const items = seasonItems({
      floweringStart: 'a',
      floweringEnd: 'b',
      harvestStart: 'start',
      harvestEnd: 'end',
      market: 'm',
      frost: 'f',
    });
    expect(items.filter((i) => i.id.startsWith('hs-'))).toHaveLength(FIELDS.length);
    expect(items.filter((i) => i.id.startsWith('he-'))).toHaveLength(FIELDS.length);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });
});

describe('farmMap', () => {
  it('has a single root and every node points to a node that exists', () => {
    const nodes = farmMap('fr', { farm: 'F', fields: 'C', buyers: 'A', pies: 'T' });
    const ids = new Set(nodes.map((n) => n.id));
    expect(nodes.filter((n) => !n.parent)).toHaveLength(1);
    for (const n of nodes) if (n.parent) expect(ids.has(n.parent)).toBe(true);
  });
});
