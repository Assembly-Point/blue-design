/**
 * breadcrumbs-model.ts: the pure rules behind the Breadcrumbs component.
 *
 * Where it lives: packages/ui, next to Breadcrumbs.tsx. Apps use findTrail to turn a tree (side panel,
 * layers, hierarchy) into the list of places above a node, then hand that list to <Breadcrumbs>.
 * Worth knowing: crumbRole decides which crumbs collapse to their icon on a phone (the middle ones),
 * so the model is tested without rendering anything.
 */

export type CrumbRole = 'only' | 'first' | 'middle' | 'last';

/** The place of a crumb in the trail: the first and last always show their name, the middle ones may collapse. */
export function crumbRole(index: number, count: number): CrumbRole {
  if (count <= 1) return 'only';
  if (index === 0) return 'first';
  if (index === count - 1) return 'last';
  return 'middle';
}

interface TreeLike<T> {
  children?: readonly T[];
}

/** The nodes from the root down to the first node `match` accepts, both ends included. Empty when nothing matches. */
export function findTrail<T extends TreeLike<T>>(
  nodes: readonly T[],
  match: (node: T) => boolean,
): T[] {
  for (const node of nodes) {
    if (match(node)) return [node];
    const below = node.children ? findTrail(node.children, match) : [];
    if (below.length) return [node, ...below];
  }
  return [];
}
