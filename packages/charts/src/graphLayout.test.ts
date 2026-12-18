import { describe, expect, it } from 'vitest';
import { layoutGraph } from './graphLayout';
import {
  commit,
  type GNode,
  type Graph,
  history,
  nodeHeight,
  nodeWidth,
  redo,
  undo,
} from './graphModel';

const node = (id: string, x = 0, y = 0, inputs = ['in'], outputs = ['out']): GNode => ({
  id,
  label: id,
  kind: 'process',
  x,
  y,
  inputs,
  outputs,
});

/** Small diamond: a feeds b and c, both feed d, d feeds e. Positions are deliberately messy. */
const diamond = (): Graph => ({
  nodes: [
    node('a', 500, 90, [], ['out']),
    node('e', 20, 400),
    node('b', 300, 10),
    node('c', 40, 200),
    node('d', 260, 300),
  ],
  edges: [
    { id: 'ab', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 0 } },
    { id: 'ac', from: { node: 'a', pin: 0 }, to: { node: 'c', pin: 0 } },
    { id: 'bd', from: { node: 'b', pin: 0 }, to: { node: 'd', pin: 0 } },
    { id: 'cd', from: { node: 'c', pin: 0 }, to: { node: 'd', pin: 0 } },
    { id: 'de', from: { node: 'd', pin: 0 }, to: { node: 'e', pin: 0 } },
  ],
});

/** Long chain plus extra cross wires, on a pseudo-random but fixed layout. Wires always go forward in index. */
const sample = (count: number): Graph => {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const nodes = Array.from({ length: count }, (_, i) =>
    node(`n${i}`, Math.floor(rnd() * 900), Math.floor(rnd() * 900), i === 0 ? [] : ['in', 'in2'], [
      'out',
    ]),
  );
  const edges = [] as Graph['edges'];
  for (let i = 1; i < count; i++) {
    const from = i - 1 - Math.floor(rnd() * Math.min(i, 3));
    edges.push({ id: `e${i}`, from: { node: `n${from}`, pin: 0 }, to: { node: `n${i}`, pin: 0 } });
  }
  return { nodes, edges };
};

const rect = (n: GNode) => ({
  x0: n.x,
  y0: n.y,
  x1: n.x + nodeWidth(n.label),
  y1: n.y + nodeHeight(n),
});

describe('layoutGraph', () => {
  it('places each node in the column of its wire depth, left to right', () => {
    const out = layoutGraph(diamond());
    const at = (id: string) => out.nodes.find((n) => n.id === id) as GNode;
    expect(at('a').x).toBeLessThan(at('b').x);
    expect(at('b').x).toBe(at('c').x);
    expect(at('c').x).toBeLessThan(at('d').x);
    expect(at('d').x).toBeLessThan(at('e').x);
  });

  it('puts every wire from a lower column to a higher one', () => {
    for (const g of [diamond(), sample(100)]) {
      const out = layoutGraph(g);
      const x = new Map(out.nodes.map((n) => [n.id, n.x]));
      for (const e of out.edges)
        expect(x.get(e.from.node)).toBeLessThan(x.get(e.to.node) as number);
    }
  });

  it('leaves no two nodes overlapping, including on a 100-node graph', () => {
    const out = layoutGraph(sample(100));
    const boxes = out.nodes.map(rect);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i] as ReturnType<typeof rect>;
        const b = boxes[j] as ReturnType<typeof rect>;
        const apart = a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0;
        expect(apart).toBe(true);
      }
  });

  it('is deterministic and keeps ids, wires and groups', () => {
    const g: Graph = { ...diamond(), groups: [{ id: 'G', label: 'Team', members: ['b', 'c'] }] };
    const once = layoutGraph(g);
    expect(layoutGraph(g)).toEqual(once);
    expect(once.nodes.map((n) => n.id)).toEqual(g.nodes.map((n) => n.id));
    expect(once.edges).toEqual(g.edges);
    expect(once.groups).toEqual(g.groups);
  });

  it('returns a graph with a loop unchanged', () => {
    const g: Graph = {
      nodes: [node('p'), node('q')],
      edges: [
        { id: 'pq', from: { node: 'p', pin: 0 }, to: { node: 'q', pin: 0 } },
        { id: 'qp', from: { node: 'q', pin: 0 }, to: { node: 'p', pin: 0 } },
      ],
    };
    expect(layoutGraph(g)).toBe(g);
  });

  it('is one undo step back to the previous positions', () => {
    const g = diamond();
    const h = commit(history(g), layoutGraph(g));
    expect(h.present).not.toBe(g);
    expect(undo(h).present).toBe(g);
    expect(redo(undo(h)).present).toEqual(layoutGraph(g));
  });
});
