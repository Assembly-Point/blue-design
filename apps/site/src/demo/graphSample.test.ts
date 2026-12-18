import { validateGraph } from '@blue-design/charts';
import { describe, expect, it } from 'vitest';
import { sampleGraph } from './graphSample';

describe('sample workflow', () => {
  const g = sampleGraph((key) => key);

  it('has nine nodes of three kinds and one group', () => {
    expect(g.nodes).toHaveLength(9);
    expect(new Set(g.nodes.map((n) => n.kind))).toEqual(new Set(['source', 'process', 'output']));
    expect(g.groups?.[0]?.members.sort()).toEqual(['exif', 'geo']);
  });

  it('keeps exactly one invalid wire, the one that breaks the type rule', () => {
    const issues = validateGraph(g);
    expect(issues.map((i) => [i.code, i.node])).toEqual([['type-mismatch', 'geo']]);
  });
});
