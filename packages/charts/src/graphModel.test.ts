import { describe, expect, it } from 'vitest';
import {
  bounds,
  commit,
  connect,
  detailAt,
  fitView,
  type Graph,
  history,
  redo,
  removeNodes,
  topoOrder,
  undo,
  wouldCycle,
} from './graphModel';

const n = (id: string, x = 0): Graph['nodes'][number] => ({
  id,
  label: id,
  kind: 'process',
  x,
  y: 0,
  inputs: ['in'],
  outputs: ['out'],
});
const g0: Graph = { nodes: [n('a'), n('b', 200), n('c', 400)], edges: [] };
const ok = (r: ReturnType<typeof connect>): Graph => {
  if (!r.ok) throw new Error(r.reason);
  return r.graph;
};
const P = (node: string) => ({ node, pin: 0 });

describe('connect', () => {
  it('connects output to input', () => {
    expect(ok(connect(g0, P('a'), P('b'), 'e1')).edges).toHaveLength(1);
  });
  it('rejects self loops and cycles', () => {
    expect(wouldCycle(g0, 'a', 'a')).toBe(true);
    const g = ok(connect(ok(connect(g0, P('a'), P('b'), 'e1')), P('b'), P('c'), 'e2'));
    expect(connect(g, P('c'), P('a'), 'e3')).toEqual({
      ok: false,
      reason: 'That would create a loop',
      reasonKey: 'Charts.NodeEditor.Error.Loop',
    });
  });
  it('replaces the wire on an occupied input', () => {
    const g = ok(connect(ok(connect(g0, P('a'), P('c'), 'e1')), P('b'), P('c'), 'e2'));
    expect(g.edges.map((e) => e.id)).toEqual(['e2']);
  });
  it('rejects bad pins and duplicates', () => {
    expect(connect(g0, { node: 'a', pin: 3 }, P('b')).ok).toBe(false);
    const g = ok(connect(g0, P('a'), P('b'), 'e1'));
    expect(connect(g, P('a'), P('b'))).toEqual({
      ok: false,
      reason: 'Already connected',
      reasonKey: 'Charts.NodeEditor.Error.Duplicate',
    });
  });
});

describe('graph helpers', () => {
  it('removes nodes with their wires', () => {
    const r = removeNodes(ok(connect(g0, P('a'), P('b'), 'e1')), new Set(['a']));
    expect(r.nodes).toHaveLength(2);
    expect(r.edges).toHaveLength(0);
  });
  it('orders topologically and detects cycles in loaded data', () => {
    const order = topoOrder(ok(connect(g0, P('a'), P('b'), 'e1'))) ?? [];
    expect(order.indexOf('a')).toBeLessThan(order.indexOf('b'));
    const bad: Graph = {
      nodes: g0.nodes,
      edges: [
        { id: '1', from: P('a'), to: P('b') },
        { id: '2', from: P('b'), to: P('a') },
      ],
    };
    expect(topoOrder(bad)).toBeNull();
  });
  it('fits and bounds', () => {
    expect(bounds([]).w).toBe(1);
    const v = fitView(g0.nodes, 800, 400);
    expect(v.k).toBeGreaterThan(0.2);
    expect(v.k).toBeLessThanOrEqual(2);
  });
  it('picks semantic detail by zoom', () => {
    expect(detailAt(0.3)).toBe('dot');
    expect(detailAt(0.8)).toBe('title');
    expect(detailAt(1.5)).toBe('full');
  });
});

describe('history', () => {
  it('undoes, redoes and drops the future on a new commit', () => {
    let h = history(1);
    h = commit(h, 2);
    h = commit(h, 3);
    h = undo(h);
    expect(h.present).toBe(2);
    h = redo(h);
    expect(h.present).toBe(3);
    h = undo(undo(h));
    h = commit(h, 9);
    expect(h.future).toEqual([]);
    expect(redo(h)).toBe(h);
  });
  it('caps the past and ignores no-op commits', () => {
    let h = history(0);
    for (let i = 1; i <= 5; i++) h = commit(h, i, 3);
    expect(h.past).toEqual([2, 3, 4]);
    expect(commit(h, 5)).toBe(h);
    expect(undo(history(1)).present).toBe(1);
  });
});
