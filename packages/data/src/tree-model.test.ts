import { describe, expect, it } from 'vitest';
import {
  breadcrumb,
  moveNode,
  type TreeNode,
  toggleAll,
  toggleFlag,
  visibleRows,
} from './tree-model';

const nodes: TreeNode[] = [
  { id: 'a', parentId: null, label: 'Alpha' },
  { id: 'a1', parentId: 'a', label: 'Apple' },
  { id: 'a2', parentId: 'a', label: 'Avocado', hidden: true },
  { id: 'a2x', parentId: 'a2', label: 'Seed' },
  { id: 'b', parentId: null, label: 'Beta' },
];
const ids = (n: TreeNode[]) => n.map((x) => x.id);

describe('tree model', () => {
  it('shows only open branches and marks inherited hidden', () => {
    expect(visibleRows(nodes, new Set()).map((r) => r.node.id)).toEqual(['a', 'b']);
    const rows = visibleRows(nodes, new Set(['a', 'a2']));
    expect(rows.map((r) => r.node.id)).toEqual(['a', 'a1', 'a2', 'a2x', 'b']);
    expect(rows.find((r) => r.node.id === 'a2x')?.inheritedHidden).toBe(true);
  });
  it('filters with ancestors forced open', () => {
    expect(visibleRows(nodes, new Set(), 'seed').map((r) => r.node.id)).toEqual(['a', 'a2', 'a2x']);
  });
  it('builds a breadcrumb', () => {
    expect(breadcrumb(nodes, 'a2x').map((n) => n.label)).toEqual(['Alpha', 'Avocado', 'Seed']);
  });
  it('moves nodes and refuses cycles', () => {
    expect(ids(moveNode(nodes, 'b', 'a1', 'before'))).toEqual(['a', 'b', 'a1', 'a2', 'a2x']);
    const inside = moveNode(nodes, 'b', 'a', 'inside');
    expect(inside.find((n) => n.id === 'b')?.parentId).toBe('a');
    expect(ids(moveNode(nodes, 'a', 'a2x', 'inside'))).toEqual(ids(nodes));
  });
  it('toggles flags and expand all', () => {
    expect(toggleFlag(nodes, 'a', 'locked')[0]?.locked).toBe(true);
    expect([...toggleAll(nodes, new Set())].sort()).toEqual(['a', 'a2']);
    expect([...toggleAll(nodes, new Set(['a', 'a2']))]).toEqual(['a']);
  });
});
