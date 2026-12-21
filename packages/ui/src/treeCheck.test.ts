import { describe, expect, it } from 'vitest';
import { type CheckTreeNode, stateOf, toggle } from './treeCheck';

const places: CheckTreeNode = {
  id: 'places',
  children: [{ id: 'mtl' }, { id: 'qc' }, { id: 'sub', children: [{ id: 'a' }, { id: 'b' }] }],
};

describe('treeCheck', () => {
  it('derives unchecked, mixed and checked from the selected leaves', () => {
    expect(stateOf(places, new Set())).toBe('unchecked');
    expect(stateOf(places, new Set(['mtl']))).toBe('mixed');
    expect(stateOf(places, new Set(['mtl', 'qc', 'a', 'b']))).toBe('checked');
    expect(stateOf(places.children?.[2] as CheckTreeNode, new Set(['a']))).toBe('mixed');
  });

  it('selects every leaf when a mixed or empty parent is clicked', () => {
    expect([...toggle(places, new Set(['mtl']))].sort()).toEqual(['a', 'b', 'mtl', 'qc']);
  });

  it('clears every leaf when a fully checked parent is clicked, and does not mutate', () => {
    const all = new Set(['mtl', 'qc', 'a', 'b']);
    expect(toggle(places, all).size).toBe(0);
    expect(all.size).toBe(4);
  });
});
