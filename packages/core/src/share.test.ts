import { describe, expect, it } from 'vitest';
import { formatMinutes, pickTree, rollup, rollupAll, type ShareTask } from './share';

const tree: ShareTask[] = [
  {
    id: 'move',
    title: 'Move',
    children: [
      { id: 'pack', title: 'Pack', estimate: 120, done: true },
      { id: 'truck', title: 'Truck', estimate: 60, progress: 0.5 },
      {
        id: 'papers',
        title: 'Papers',
        children: [
          { id: 'lease', title: 'Lease', estimate: 30 },
          { id: 'mail', title: 'Mail', estimate: 30, done: true },
        ],
      },
    ],
  },
  { id: 'gift', title: 'Gift' },
];

describe('rollup', () => {
  it('weights progress by estimate and sums the time left', () => {
    const r = rollup(tree[0] as ShareTask);
    // done: 120 + 30 + half of 60 = 180 of 240
    expect(r.progress).toBeCloseTo(0.75);
    expect(r.estimate).toBe(240);
    expect(r.remaining).toBe(60);
    expect(r.doneCount).toBe(2);
    expect(r.count).toBe(4);
  });

  it('counts tasks equally when nothing has an estimate', () => {
    const r = rollup({
      id: 'x',
      title: 'x',
      children: [
        { id: 'a', title: 'a', done: true },
        { id: 'b', title: 'b' },
      ],
    });
    expect(r.progress).toBe(0.5);
    expect(r.estimate).toBe(0);
  });

  it('gives a task without an estimate the average weight of its siblings', () => {
    const all = rollupAll(tree);
    // move: 240 min at 0.75; gift: no estimate, weighs 240 at 0
    expect(all.progress).toBeCloseTo(0.375);
    expect(all.remaining).toBe(60);
    expect(all.count).toBe(5);
  });

  it('clamps bad progress values', () => {
    expect(rollup({ id: 'a', title: 'a', progress: 4 }).progress).toBe(1);
    expect(rollup({ id: 'a', title: 'a', progress: Number.NaN }).progress).toBe(0);
  });
});

describe('pickTree', () => {
  it('keeps a chosen subtree whole and frames chosen descendants with their parents', () => {
    const picked = pickTree(tree, new Set(['papers', 'gift']));
    expect(picked.map((t) => t.id)).toEqual(['move', 'gift']);
    expect(picked[0]?.children?.map((t) => t.id)).toEqual(['papers']);
    expect(picked[0]?.children?.[0]?.children).toHaveLength(2);
  });

  it('returns nothing when nothing is chosen', () => {
    expect(pickTree(tree, new Set())).toEqual([]);
  });
});

describe('formatMinutes', () => {
  it('formats minutes, hours and days', () => {
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(150)).toBe('2 h 30');
    expect(formatMinutes(120)).toBe('2 h');
    expect(formatMinutes(60 * 50, 'en')).toBe('2 d 2 h');
  });
});
