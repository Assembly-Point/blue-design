import { describe, expect, it } from 'vitest';
import { crumbRole, findTrail } from './breadcrumbs-model';

interface N {
  id: string;
  children?: N[];
}

const tree: N[] = [
  {
    id: 'design',
    children: [{ id: 'layers', children: [{ id: 'elements' }, { id: 'components' }] }],
  },
  { id: 'help', children: [{ id: 'wiki' }] },
];

describe('findTrail', () => {
  it('returns the nodes from the root down to the match', () => {
    expect(findTrail(tree, (n) => n.id === 'components').map((n) => n.id)).toEqual([
      'design',
      'layers',
      'components',
    ]);
  });
  it('returns only the node itself for a top level match', () => {
    expect(findTrail(tree, (n) => n.id === 'help').map((n) => n.id)).toEqual(['help']);
  });
  it('returns an empty trail when nothing matches', () => {
    expect(findTrail(tree, (n) => n.id === 'nope')).toEqual([]);
  });
});

describe('crumbRole', () => {
  it('names the role of each crumb in a trail of four', () => {
    expect([0, 1, 2, 3].map((i) => crumbRole(i, 4))).toEqual(['first', 'middle', 'middle', 'last']);
  });
  it('treats a trail of one as a single crumb and a trail of two as first and last', () => {
    expect(crumbRole(0, 1)).toBe('only');
    expect([crumbRole(0, 2), crumbRole(1, 2)]).toEqual(['first', 'last']);
  });
});
