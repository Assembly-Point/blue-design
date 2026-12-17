import { describe, expect, it } from 'vitest';
import {
  bounds,
  commit,
  connect,
  detailAt,
  fitView,
  type Graph,
  groupNodes,
  history,
  redo,
  removeNodes,
  topoOrder,
  undo,
  ungroup,
  validateGraph,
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

describe('typed pins', () => {
  const typed = (id: string, outTypes: string[], inTypes: string[]): Graph['nodes'][number] => ({
    ...n(id),
    inTypes,
    outTypes,
  });
  const g: Graph = {
    nodes: [
      typed('src', ['audio'], []),
      typed('mix', ['any'], ['audio']),
      typed('txt', [], ['text']),
    ],
    edges: [],
  };
  it('connects matching types and any on either side', () => {
    expect(connect(g, P('src'), P('mix'), 'e1').ok).toBe(true);
  });
  it('refuses a mismatched type with a reason', () => {
    expect(connect(g, P('src'), P('txt'), 'e1')).toEqual({
      ok: false,
      reason: 'Pin types do not match',
      reasonKey: 'Charts.NodeEditor.Error.Type',
    });
  });
  it('flags a mismatched wire that was loaded from data', () => {
    const bad: Graph = { ...g, edges: [{ id: 'x', from: P('src'), to: P('txt') }] };
    const issues = validateGraph(bad);
    expect(issues[0]).toMatchObject({ code: 'type-mismatch', level: 'error', node: 'txt' });
  });
});

describe('validateGraph', () => {
  it('reports a cycle as an error and sorts errors first', () => {
    const bad: Graph = {
      nodes: g0.nodes,
      edges: [
        { id: '1', from: P('a'), to: P('b') },
        { id: '2', from: P('b'), to: P('a') },
      ],
    };
    const issues = validateGraph(bad);
    expect(issues[0]).toMatchObject({ code: 'cycle', level: 'error' });
    expect(issues.at(-1)?.level).toBe('warn');
  });
  it('warns about unwired inputs and isolated nodes, but not sources', () => {
    const issues = validateGraph(ok(connect(g0, P('a'), P('b'), 'e1')));
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'unwired-input', node: 'a', pin: 0 }),
    );
    expect(issues.some((i) => i.code === 'isolated-node' && i.node === 'c')).toBe(true);
    const src: Graph = { nodes: [{ ...n('s'), kind: 'source', inputs: [] }], edges: [] };
    expect(validateGraph(src).map((i) => i.code)).toEqual(['isolated-node']);
    const alone = validateGraph({ nodes: [n('z')], edges: [] });
    expect(alone.map((i) => i.code)).toEqual(['unwired-input', 'isolated-node']);
  });
  it('reports wires to missing nodes and missing pins', () => {
    const bad: Graph = {
      nodes: g0.nodes,
      edges: [
        { id: 'm', from: P('a'), to: P('gone') },
        { id: 'p', from: { node: 'a', pin: 4 }, to: P('b') },
      ],
    };
    const codes = validateGraph(bad).map((i) => i.code);
    expect(codes).toContain('missing-node');
    expect(codes).toContain('bad-pin');
  });
  it('has no errors for a valid chain', () => {
    const chain = ok(connect(ok(connect(g0, P('a'), P('b'), 'e1')), P('b'), P('c'), 'e2'));
    expect(validateGraph(chain).filter((i) => i.level === 'error')).toEqual([]);
  });
});

describe('groups', () => {
  it('groups known nodes and ignores unknown ones', () => {
    const r = groupNodes(g0, ['a', 'b', 'nope', 'a'], 'Audio', 'g1');
    expect(r.groups).toEqual([{ id: 'g1', label: 'Audio', members: ['a', 'b'] }]);
  });
  it('returns the graph unchanged when nothing known is selected', () => {
    expect(groupNodes(g0, ['nope'], 'X', 'g1')).toBe(g0);
  });
  it('moves a node out of its old group into the new one', () => {
    const first = groupNodes(g0, ['a', 'b'], 'One', 'g1');
    const second = groupNodes(first, ['b', 'c'], 'Two', 'g2');
    expect(second.groups?.map((grp) => [grp.id, grp.members])).toEqual([
      ['g1', ['a']],
      ['g2', ['b', 'c']],
    ]);
  });
  it('ungroups and keeps the nodes', () => {
    const grouped = groupNodes(g0, ['a', 'b'], 'One', 'g1');
    const r = ungroup(grouped, 'g1');
    expect(r.groups).toEqual([]);
    expect(r.nodes).toHaveLength(3);
  });
  it('drops a removed node from its group and removes empty groups', () => {
    const grouped = groupNodes(g0, ['a', 'b'], 'One', 'g1');
    const r = removeNodes(grouped, new Set(['a']));
    expect(r.groups).toEqual([{ id: 'g1', label: 'One', members: ['b'] }]);
    expect(removeNodes(grouped, new Set(['a', 'b'])).groups).toEqual([]);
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
