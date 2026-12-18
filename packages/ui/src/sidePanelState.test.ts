import { describe, expect, it } from 'vitest';
import { activeLeafId, moveBefore, ordered, type SidePanelNode, trailIds } from './sidePanelState';

const tree: SidePanelNode[] = [
  {
    id: 'farm',
    label: 'Farm',
    heading: true,
    children: [
      { id: '/', label: 'Dashboard', href: '/' },
      {
        id: 'grow',
        label: 'Growing',
        children: [
          { id: '/app/orchard', label: 'Orchard', href: '/app/orchard' },
          { id: '/app/orchard-game', label: 'Game', href: '/app/orchard-game' },
        ],
      },
    ],
  },
  {
    id: 'design',
    label: 'Design',
    heading: true,
    children: [
      {
        id: 'help',
        label: 'Learn',
        children: [
          { id: '/wiki', label: 'Wiki', href: '/wiki' },
          { id: '/builder', label: 'Builder', href: '/design/builder/' },
        ],
      },
    ],
  },
];

describe('activeLeafId', () => {
  it('finds the leaf of an exact path', () => {
    expect(activeLeafId(tree, '/app/orchard')).toBe('/app/orchard');
  });

  it('lights the parent page for a sub page, never a sibling with a longer shared prefix', () => {
    expect(activeLeafId(tree, '/wiki/themes')).toBe('/wiki');
    expect(activeLeafId(tree, '/app/orchard-game')).toBe('/app/orchard-game');
    expect(activeLeafId(tree, '/app/orchard/rows')).toBe('/app/orchard');
  });

  it('matches the home link on the home page only', () => {
    expect(activeLeafId(tree, '/')).toBe('/');
    expect(activeLeafId(tree, '/nowhere')).toBeUndefined();
  });

  it('ignores the /design base path, a trailing slash and a query string', () => {
    expect(activeLeafId(tree, '/design/app/orchard/?lang=en')).toBe('/app/orchard');
    expect(activeLeafId(tree, '/design')).toBe('/');
  });

  it('never matches a link to another app', () => {
    expect(activeLeafId(tree, '/design/builder/')).toBeUndefined();
  });

  it('has no current page without a path', () => {
    expect(activeLeafId(tree, undefined)).toBeUndefined();
  });
});

describe('trailIds', () => {
  it('lists the sections above a leaf, outermost first', () => {
    expect(trailIds(tree, '/app/orchard')).toEqual(['farm', 'grow']);
    expect(trailIds(tree, '/wiki')).toEqual(['design', 'help']);
  });

  it('is empty for a leaf directly under a heading, or an unknown id', () => {
    expect(trailIds(tree, '/')).toEqual(['farm']);
    expect(trailIds(tree, 'nope')).toEqual([]);
    expect(trailIds(tree, undefined)).toEqual([]);
  });
});

describe('ordering', () => {
  it('keeps unordered nodes at the end, in their place', () => {
    const nodes = ['a', 'b', 'c'].map((id) => ({ id, label: id }));
    expect(ordered(nodes, ['c', 'a']).map((n) => n.id)).toEqual(['c', 'a', 'b']);
    expect(ordered(nodes, undefined)).toBe(nodes);
  });

  it('moves a node before another, or last', () => {
    expect(moveBefore(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(moveBefore(['a', 'b', 'c'], 'a', null)).toEqual(['b', 'c', 'a']);
  });
});
