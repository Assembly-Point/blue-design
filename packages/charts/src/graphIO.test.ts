import { describe, expect, it } from 'vitest';
import { exportSvg, parseGraph, serializeGraph } from './graphIO';
import type { Graph } from './graphModel';

const demo: Graph = {
  nodes: [
    { id: 'a', label: 'Source', kind: 'source', x: 0, y: 0, inputs: [], outputs: ['audio'] },
    {
      id: 'b',
      label: 'Transcription',
      kind: 'process',
      x: 240,
      y: 40,
      inputs: ['audio'],
      outputs: ['texte'],
    },
  ],
  edges: [{ id: 'e1', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 0 } }],
};

describe('graphIO', () => {
  it('round-trips the demo graph', () => {
    const result = parseGraph(serializeGraph(demo));
    expect(result).toEqual({ ok: true, graph: demo });
  });

  it('rejects a wire to a node that is not in the file', () => {
    const broken = {
      ...demo,
      edges: [{ id: 'x', from: { node: 'a', pin: 0 }, to: { node: 'zz', pin: 0 } }],
    };
    expect(parseGraph(JSON.stringify(broken))).toEqual({ ok: false, error: 'wire' });
  });

  it('rejects a wire to a pin the node does not have', () => {
    const broken = {
      ...demo,
      edges: [{ id: 'x', from: { node: 'a', pin: 0 }, to: { node: 'b', pin: 4 } }],
    };
    expect(parseGraph(JSON.stringify(broken))).toEqual({ ok: false, error: 'wire' });
  });

  it('reports text that is not JSON as a json error', () => {
    expect(parseGraph('{ nope')).toEqual({ ok: false, error: 'json' });
  });

  it('reports JSON that is not a graph as a shape error', () => {
    expect(parseGraph('{"nodes":"x","edges":[]}')).toEqual({ ok: false, error: 'shape' });
  });

  it('draws one card per node and one path per wire in the SVG', () => {
    const svg = exportSvg(demo);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.match(/<rect width=/g)?.length).toBe(demo.nodes.length + 1);
    expect(svg.match(/<path /g)?.length).toBe(demo.edges.length);
  });
});
