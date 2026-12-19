import { describe, expect, it } from 'vitest';
import { type Graph, groupNodes, isBypassed, setBypass, setGroupBypass } from './graphModel';

const node = (id: string) => ({
  id,
  label: id,
  kind: 'process' as const,
  x: 0,
  y: 0,
  inputs: ['in'],
  outputs: ['out'],
});
const graph: Graph = { nodes: [node('a'), node('b'), node('c')], edges: [] };

describe('bypass', () => {
  it('flips a selection: any active node makes all bypassed, then all come back', () => {
    const once = setBypass(graph, new Set(['a', 'b']));
    expect(['a', 'b', 'c'].map((id) => isBypassed(once, id))).toEqual([true, true, false]);
    const mixed = setBypass(once, new Set(['b']), false);
    const twice = setBypass(mixed, new Set(['a', 'b']));
    expect(isBypassed(twice, 'b')).toBe(true);
    const back = setBypass(twice, new Set(['a', 'b']));
    expect(back.nodes.every((n) => !('bypassed' in n))).toBe(true);
  });

  it('bypasses every member of a bypassed group, and leaves the input graph untouched', () => {
    const grouped = groupNodes(graph, ['b', 'c'], 'Effects', 'g1');
    const off = setGroupBypass(grouped, 'g1', true);
    expect(isBypassed(off, 'c')).toBe(true);
    expect(isBypassed(off, 'a')).toBe(false);
    expect(isBypassed(grouped, 'c')).toBe(false);
    expect(setGroupBypass(off, 'missing', true)).toBe(off);
  });
});
