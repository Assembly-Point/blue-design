import { describe, expect, it } from 'vitest';
import { layoutMindMap, type MindNode } from './mindmap-model';

const nodes: MindNode[] = [
  { id: 'root', title: 'Project' },
  { id: 'plan', title: 'Plan', parent: 'root' },
  { id: 'build', title: 'Build', parent: 'root' },
  { id: 'spec', title: 'Spec', parent: 'plan' },
  { id: 'test', title: 'Test', parent: 'plan' },
];

describe('layoutMindMap', () => {
  const placed = layoutMindMap(nodes);
  const byId = (id: string) => placed.find((p) => p.id === id);

  it('returns an empty list for no nodes', () => {
    expect(layoutMindMap([])).toEqual([]);
  });

  it('places every node once', () => {
    expect(placed).toHaveLength(nodes.length);
    expect(new Set(placed.map((p) => p.id)).size).toBe(nodes.length);
  });

  it('puts each depth in its own column', () => {
    expect(byId('root')?.depth).toBe(0);
    expect(byId('plan')?.depth).toBe(1);
    expect(byId('spec')?.depth).toBe(2);
    expect(byId('spec')?.x).toBe(2 * 200);
  });

  it('gives each leaf its own row and centres a parent on its children', () => {
    const spec = byId('spec');
    const test = byId('test');
    const plan = byId('plan');
    expect(spec?.y).not.toBe(test?.y);
    expect(plan?.y).toBe(((spec?.y ?? 0) + (test?.y ?? 0)) / 2);
  });

  it('turns a node with an unknown parent into a root', () => {
    const orphan = layoutMindMap([{ id: 'o', title: 'Orphan', parent: 'missing' }]);
    expect(orphan[0]).toMatchObject({ id: 'o', depth: 0, x: 0 });
  });

  it('terminates on a cycle with no root and places nothing from it', () => {
    const cyclic = layoutMindMap([
      { id: 'a', title: 'A', parent: 'b' },
      { id: 'b', title: 'B', parent: 'a' },
    ]);
    expect(cyclic).toHaveLength(0);
  });
});
