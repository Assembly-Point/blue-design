import type { ShareTask } from '@blue-design/core/share';
import { describe, expect, it } from 'vitest';
import { addTask, removeTask, tickOf, toggleChosen, updateTask } from './tree';

const tree: ShareTask[] = [
  {
    id: 'p',
    title: 'Project',
    children: [
      {
        id: 'a',
        title: 'A',
        children: [
          { id: 'a1', title: 'A1' },
          { id: 'a2', title: 'A2' },
        ],
      },
      { id: 'b', title: 'B' },
    ],
  },
  { id: 'q', title: 'Other' },
];

describe('task edits', () => {
  it('updates, adds and removes nested tasks', () => {
    let t = updateTask(tree, 'a2', { done: true });
    expect(t[0]?.children?.[0]?.children?.[1]?.done).toBe(true);
    t = addTask(t, 'b', { id: 'b1', title: 'B1' });
    expect(t[0]?.children?.[1]?.children?.map((c) => c.id)).toEqual(['b1']);
    t = removeTask(t, 'a');
    expect(t[0]?.children?.map((c) => c.id)).toEqual(['b']);
    expect(tree[0]?.children).toHaveLength(2);
  });
});

describe('choosing rows for a view', () => {
  it('ticks a subtree as one id and shows ancestors as partly ticked', () => {
    const chosen = toggleChosen(tree, ['a1'], 'a');
    expect(chosen).toEqual(['a']);
    const set = new Set(chosen);
    expect(tickOf(tree, set, 'a2')).toBe('on');
    expect(tickOf(tree, set, 'p')).toBe('some');
    expect(tickOf(tree, set, 'q')).toBe('off');
  });

  it('unticking a row inside a ticked project keeps its siblings ticked', () => {
    const chosen = toggleChosen(tree, ['p'], 'a1');
    expect(chosen.sort()).toEqual(['a2', 'b']);
  });

  it('unticks a directly chosen row', () => {
    expect(toggleChosen(tree, ['q', 'b'], 'q')).toEqual(['b']);
  });
});
