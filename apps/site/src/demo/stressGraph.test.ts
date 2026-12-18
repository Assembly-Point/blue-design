import { describe, expect, it } from 'vitest';
import { stressGraph } from './stressGraph';

describe('stressGraph', () => {
  it('returns exactly the requested number of nodes', () => {
    expect(stressGraph(100).nodes).toHaveLength(100);
    expect(stressGraph(500).nodes).toHaveLength(500);
  });

  it('gives the same graph for the same seed and a different one for another seed', () => {
    expect(stressGraph(100, 7)).toEqual(stressGraph(100, 7));
    expect(stressGraph(100, 7).edges).not.toEqual(stressGraph(100, 8).edges);
  });

  it('names every node as a row of the orchard, in the language of the page', () => {
    expect(stressGraph(3).nodes.map((n) => n.label)).toEqual(['Row 001', 'Row 002', 'Row 003']);
    expect(stressGraph(1, 1, 'Rangée').nodes[0]?.label).toBe('Rangée 001');
  });

  it('wires about 130 links for 100 nodes, all to earlier columns, with no dangling ends', () => {
    const g = stressGraph(100);
    expect(g.edges.length).toBeGreaterThanOrEqual(120);
    expect(g.edges.length).toBeLessThanOrEqual(150);
    const byId = new Map(g.nodes.map((n) => [n.id, n]));
    for (const e of g.edges) {
      const from = byId.get(e.from.node);
      const to = byId.get(e.to.node);
      expect(from).toBeDefined();
      expect(to).toBeDefined();
      expect(from !== undefined && to !== undefined && from.x < to.x).toBe(true);
    }
  });
});
