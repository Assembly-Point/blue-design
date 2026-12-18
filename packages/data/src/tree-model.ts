/**
 * tree-model.ts: the pure rules of the outline tree (children, ancestors, visible rows, moves).
 *
 * Context: Tree.tsx shows nested items such as layers, sections or folders. The tree is kept as a
 * flat list where each node names its parent, which is easy to store and to move. This file holds
 * the rules for reading and changing that list, so the component only draws it.
 * What it implements: TreeNode (id, parentId, label, hidden and locked flags), TreeRow (a node with
 * its depth and state), childrenOf, ancestorIds, breadcrumb, expandableIds, visibleRows (the rows to
 * draw for a set of open branches, carrying hidden and locked state down from the ancestors),
 * moveNode (before, after or inside), toggleFlag and toggleAll.
 * Gotcha: moveNode refuses to drop a node into its own descendants, which would create a cycle.
 */
import type { ReactNode } from 'react';
export interface TreeNode {
  id: string;
  parentId: string | null;
  label: string;
  hidden?: boolean;
  locked?: boolean;
  /** An optional icon drawn before the label, to tell kinds of rows apart. */
  icon?: ReactNode;
  /** Optional muted text after the label, such as the kind of item behind a custom name. */
  detail?: string;
}

export interface TreeRow {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  /** Hidden or locked because an ancestor is. */
  inheritedHidden: boolean;
  inheritedLocked: boolean;
}

export function childrenOf(nodes: readonly TreeNode[], parentId: string | null): TreeNode[] {
  return nodes.filter((n) => n.parentId === parentId);
}

export function ancestorIds(nodes: readonly TreeNode[], id: string): string[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const out: string[] = [];
  const seen = new Set<string>([id]);
  let cur = byId.get(id)?.parentId ?? null;
  while (cur && !seen.has(cur)) {
    out.unshift(cur);
    seen.add(cur);
    cur = byId.get(cur)?.parentId ?? null;
  }
  return out;
}

export function breadcrumb(nodes: readonly TreeNode[], id: string): TreeNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return [...ancestorIds(nodes, id), id].map((x) => byId.get(x)).filter((n): n is TreeNode => !!n);
}

export function expandableIds(nodes: readonly TreeNode[]): string[] {
  const parents = new Set(nodes.map((n) => n.parentId));
  return nodes.filter((n) => parents.has(n.id)).map((n) => n.id);
}

/** Rows to show, depth first. A filter keeps matches plus their ancestors and forces those open. */
export function visibleRows(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  filter = '',
): TreeRow[] {
  const q = filter.trim().toLowerCase();
  const keep = new Set<string>();
  if (q) {
    for (const n of nodes) {
      if (n.label.toLowerCase().includes(q)) {
        keep.add(n.id);
        for (const a of ancestorIds(nodes, n.id)) keep.add(a);
      }
    }
  }
  const rows: TreeRow[] = [];
  const walk = (
    parentId: string | null,
    depth: number,
    hid: boolean,
    lock: boolean,
    guard: Set<string>,
  ) => {
    for (const node of childrenOf(nodes, parentId)) {
      if (guard.has(node.id) || (q && !keep.has(node.id))) continue;
      const kids = childrenOf(nodes, node.id).filter((k) => !q || keep.has(k.id));
      const open = q ? kids.length > 0 : expanded.has(node.id);
      rows.push({
        node,
        depth,
        hasChildren: kids.length > 0,
        open,
        inheritedHidden: hid,
        inheritedLocked: lock,
      });
      if (open) {
        walk(
          node.id,
          depth + 1,
          hid || !!node.hidden,
          lock || !!node.locked,
          new Set([...guard, node.id]),
        );
      }
    }
  };
  walk(null, 0, false, false, new Set());
  return rows;
}

export type DropPosition = 'before' | 'after' | 'inside';

/** Reorder or reparent. Returns the same array when the move is invalid (onto itself or into its own subtree). */
export function moveNode(
  nodes: readonly TreeNode[],
  id: string,
  targetId: string,
  position: DropPosition,
): TreeNode[] {
  if (id === targetId) return [...nodes];
  const moving = nodes.find((n) => n.id === id);
  const target = nodes.find((n) => n.id === targetId);
  if (!moving || !target || ancestorIds(nodes, targetId).includes(id)) return [...nodes];
  const parentId = position === 'inside' ? target.id : target.parentId;
  const rest = nodes.filter((n) => n.id !== id);
  const moved: TreeNode = { ...moving, parentId };
  if (position === 'inside') {
    // Append after the last existing child to keep order predictable.
    let last = -1;
    rest.forEach((n, i) => {
      if (n.parentId === target.id) last = i;
    });
    rest.splice(last >= 0 ? last + 1 : rest.indexOf(target) + 1, 0, moved);
    return rest;
  }
  const at = rest.findIndex((n) => n.id === targetId);
  rest.splice(position === 'before' ? at : at + 1, 0, moved);
  return rest;
}

export function toggleFlag(
  nodes: readonly TreeNode[],
  id: string,
  flag: 'hidden' | 'locked',
): TreeNode[] {
  return nodes.map((n) => (n.id === id ? { ...n, [flag]: !n[flag] } : n));
}

/** One button flips between expand all and collapse all; collapsing keeps root rows open so the panel never empties. */
export function toggleAll(nodes: readonly TreeNode[], expanded: ReadonlySet<string>): Set<string> {
  const all = expandableIds(nodes);
  const allOpen = all.every((id) => expanded.has(id));
  if (!allOpen) return new Set(all);
  return new Set(all.filter((id) => nodes.find((n) => n.id === id)?.parentId === null));
}
