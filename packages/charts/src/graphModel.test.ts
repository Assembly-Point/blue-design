import { describe, expect, it } from 'vitest';
import {
  bounds,
  commit,
  connect,
  copySelection,
  detailAt,
  filterLibrary,
  fitView,
  type Graph,
  groupNodes,
  history,
  insertOnEdge,
  type LibraryItem,
  NODE_W,
  nodeWidth,
  pasteGraph,
  rectFromCorners,
  redo,
  removeNodes,
  selectInRect,
  TITLE_K,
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

describe('nodeWidth', () => {
  it('never narrower than NODE_W, and grows with the label', () => {
    expect(nodeWidth('Map')).toBe(NODE_W);
    expect(nodeWidth('Retirer les doublons')).toBeGreaterThan(nodeWidth('Carte'));
  });
});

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
  it('fits a small graph at title zoom or closer on a phone', () => {
    const small = Array.from({ length: 6 }, (_, i) => ({
      id: `n${i}`,
      label: `Node ${i}`,
      kind: 'process' as const,
      x: (i % 3) * 300,
      y: Math.floor(i / 3) * 160,
      inputs: ['in'],
      outputs: ['out'],
    }));
    const k = fitView(small, 390, 500).k;
    expect(k).toBeGreaterThanOrEqual(TITLE_K);
    expect(detailAt(k)).not.toBe('dot');
  });
  it('fits a large graph to the viewport, dots included', () => {
    const big = Array.from({ length: 100 }, (_, i) => ({
      id: `n${i}`,
      label: `Node ${i}`,
      kind: 'process' as const,
      x: (i % 10) * 400,
      y: Math.floor(i / 10) * 300,
      inputs: ['in'],
      outputs: ['out'],
    }));
    expect(detailAt(fitView(big, 390, 500).k)).toBe('dot');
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
  it('refuses a mismatched type and names both types in the reason', () => {
    expect(connect(g, P('src'), P('txt'), 'e1')).toEqual({
      ok: false,
      reason: 'audio cannot connect to text',
      reasonKey: 'Charts.NodeEditor.Error.TypeNames',
      params: { from: 'audio', to: 'text' },
    });
  });
  it('flags a mismatched wire that was loaded from data', () => {
    const bad: Graph = { ...g, edges: [{ id: 'x', from: P('src'), to: P('txt') }] };
    const issues = validateGraph(bad);
    expect(issues[0]).toMatchObject({
      code: 'type-mismatch',
      level: 'error',
      node: 'txt',
      message: 'audio cannot connect to text',
      reasonKey: 'Charts.NodeEditor.Error.TypeNames',
      params: { from: 'audio', to: 'text' },
    });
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

describe('selection and paste', () => {
  it('selects the nodes a marquee touches, whatever the drag direction', () => {
    const r = rectFromCorners(230, 60, 20, -10);
    expect(r).toEqual({ x: 20, y: -10, w: 210, h: 70 });
    // a is at x 0..150, b at 200..350 (touches the rectangle), c at 400 (outside)
    expect([...selectInRect(g0.nodes, r)].sort()).toEqual(['a', 'b']);
    expect(selectInRect(g0.nodes, rectFromCorners(1000, 1000, 1100, 1100)).size).toBe(0);
  });

  it('copies only the wires that join two selected nodes', () => {
    let g = ok(connect(g0, { node: 'a', pin: 0 }, { node: 'b', pin: 0 }, 'ab'));
    g = ok(connect(g, { node: 'b', pin: 0 }, { node: 'c', pin: 0 }, 'bc'));
    const clip = copySelection(g, new Set(['a', 'b']));
    expect(clip.nodes.map((x) => x.id)).toEqual(['a', 'b']);
    expect(clip.edges.map((e) => e.id)).toEqual(['ab']);
  });

  it('pastes with new ids, keeps internal wires and drops external ones', () => {
    const clip: Graph = {
      nodes: [n('a'), n('b', 200)],
      edges: [
        { id: 'ab', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 0 } },
        { id: 'ax', from: { node: 'a', pin: 0 }, to: { node: 'zz', pin: 0 } },
      ],
    };
    let k = 0;
    const r = pasteGraph(g0, clip, 24, 24, () => `p${k++}`);
    expect(r.ids).toEqual(['p0', 'p1']);
    expect(r.graph.nodes.map((x) => x.id)).toEqual(['a', 'b', 'c', 'p0', 'p1']);
    expect(r.graph.nodes[3]).toMatchObject({ label: 'a', x: 24, y: 24 });
    expect(r.graph.edges).toEqual([
      { id: 'p2', from: { node: 'p0', pin: 0 }, to: { node: 'p1', pin: 0 } },
    ]);
    // the clipboard itself is not changed
    expect(clip.nodes.map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('add-node library', () => {
  const lib: LibraryItem[] = [
    { kind: 'source', label: 'Fichier', category: 'Entrée', inputs: [], outputs: ['out'] },
    {
      kind: 'process',
      label: 'Filtrer',
      category: 'Transformation',
      inputs: ['in'],
      outputs: ['out'],
    },
    { kind: 'output', label: 'Sortie', category: 'Fin', inputs: ['in'], outputs: [] },
  ];
  it('keeps every entry for an empty query and filters by every word', () => {
    expect(filterLibrary(lib, '  ')).toHaveLength(3);
    expect(filterLibrary(lib, 'filt trans').map((i) => i.label)).toEqual(['Filtrer']);
    expect(filterLibrary(lib, 'FICHIER').map((i) => i.label)).toEqual(['Fichier']);
    expect(filterLibrary(lib, 'zzz')).toEqual([]);
  });
  it('ignores accents when matching', () => {
    const items = [{ label: 'Été', category: 'x' }];
    expect(filterLibrary(items, 'ete')).toHaveLength(1);
  });
});

describe('insertOnEdge', () => {
  const mk = (id: string, inputs: string[], outputs: string[], x = 0): Graph['nodes'][number] => ({
    id,
    label: id,
    kind: 'process',
    x,
    y: 0,
    inputs,
    outputs,
  });
  const base: Graph = {
    nodes: [mk('a', [], ['out']), mk('b', ['in'], [], 300)],
    edges: [{ id: 'w', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 0 } }],
  };
  it('splits the wire through the new node', () => {
    const r = insertOnEdge(base, 'w', mk('m', ['in'], ['out'], 150), ['w1', 'w2']);
    if (!r.ok) throw new Error(r.reason);
    expect(r.graph.nodes.map((n) => n.id)).toEqual(['a', 'b', 'm']);
    expect(r.graph.edges.map((e) => [e.id, e.from.node, e.to.node])).toEqual([
      ['w1', 'a', 'm'],
      ['w2', 'm', 'b'],
    ]);
  });
  it('refuses a node with no input, and an unknown wire', () => {
    expect(insertOnEdge(base, 'w', mk('m', [], ['out']), ['w1', 'w2']).ok).toBe(false);
    expect(insertOnEdge(base, 'nope', mk('m', ['in'], ['out']), ['w1', 'w2']).ok).toBe(false);
  });
  it('leaves the source graph untouched', () => {
    insertOnEdge(base, 'w', mk('m', ['in'], ['out']), ['w1', 'w2']);
    expect(base.edges.map((e) => e.id)).toEqual(['w']);
  });
});
