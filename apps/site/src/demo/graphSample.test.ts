import { validateGraph } from '@blue-design/charts';
import { describe, expect, it } from 'vitest';
import { sampleGraph } from './graphSample';

describe('sample workflow', () => {
  const g = sampleGraph((key) => key);

  it('has nine nodes of three kinds and one group', () => {
    expect(g.nodes).toHaveLength(9);
    expect(new Set(g.nodes.map((n) => n.kind))).toEqual(new Set(['source', 'process', 'output']));
    expect(g.groups?.[0]?.members.sort()).toEqual(['planner', 'probe']);
  });

  it('keeps exactly one invalid wire, the buyer order plugged into the planner water input', () => {
    const issues = validateGraph(g);
    expect(issues.map((i) => [i.code, i.node])).toEqual([['type-mismatch', 'planner']]);
    const bad = g.edges.find((e) => e.id === issues[0]?.edge);
    expect(bad?.from.node).toBe('orders');
  });

  it('is a connected farm: the pump reaches the valves and the picked berries reach the delivery', () => {
    const reach = (from: string, to: string): boolean => {
      const seen = new Set([from]);
      const queue = [from];
      for (let id = queue.shift(); id; id = queue.shift()) {
        for (const e of g.edges) {
          if (e.from.node === id && !seen.has(e.to.node)) {
            seen.add(e.to.node);
            queue.push(e.to.node);
          }
        }
      }
      return seen.has(to);
    };
    expect(reach('pump', 'valves')).toBe(true);
    expect(reach('picked', 'ship')).toBe(true);
    expect(reach('pump', 'ship')).toBe(false);
  });
});
