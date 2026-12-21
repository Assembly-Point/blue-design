/**
 * treeCheck.ts: checked, unchecked and mixed state for a tree of checkboxes.
 *
 * Context: filter panels list groups with children ("Places" > "Montreal", "Quebec"). A parent
 * shows checked when every leaf below it is, mixed when only some are, and clicking it sets all of
 * them. Ported from vvd-photo-metadata's tree filter. Pairs with Checkbox's `indeterminate` prop.
 * What it implements: stateOf() derives a node's state from the selected leaf ids, toggle() returns
 * the new selection after a click (a mixed parent selects everything, like native tri-state boxes).
 * Gotcha: the selection holds leaf ids only; parents are always derived, never stored.
 */
export interface CheckTreeNode {
  id: string;
  children?: CheckTreeNode[];
}
export type CheckState = 'checked' | 'unchecked' | 'mixed';

/** Ids of every leaf under (and including) a node. */
export function leafIds(node: CheckTreeNode): string[] {
  if (!node.children?.length) return [node.id];
  return node.children.flatMap(leafIds);
}

export function stateOf(node: CheckTreeNode, selected: ReadonlySet<string>): CheckState {
  const leaves = leafIds(node);
  const on = leaves.filter((id) => selected.has(id)).length;
  if (on === 0) return 'unchecked';
  return on === leaves.length ? 'checked' : 'mixed';
}

/** New selection after a click on `node`: checked clears its leaves, anything else selects them. */
export function toggle(node: CheckTreeNode, selected: ReadonlySet<string>): Set<string> {
  const next = new Set(selected);
  const leaves = leafIds(node);
  if (stateOf(node, selected) === 'checked') for (const id of leaves) next.delete(id);
  else for (const id of leaves) next.add(id);
  return next;
}
