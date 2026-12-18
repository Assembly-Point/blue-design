/**
 * tree.ts: edits of the task tree and of a view's chosen ids, for the share builder (/app/share).
 *
 * Where it lives: apps/site/src/share. Pure functions so the builder stays small and the rules are tested.
 * Choosing a node covers its whole subtree, so the chosen set never holds a node and one of its descendants:
 * toggleChosen keeps that true, and unticking one row inside a chosen subtree ticks its siblings instead.
 */
import type { ShareTask } from '@blue-design/core/share';

export type Patch = Partial<Pick<ShareTask, 'title' | 'done' | 'progress' | 'estimate'>>;

export function updateTask(items: ShareTask[], id: string, patch: Patch): ShareTask[] {
  return items.map((t) => {
    if (t.id === id) return { ...t, ...patch };
    return t.children ? { ...t, children: updateTask(t.children, id, patch) } : t;
  });
}

/** Adds `task` at the end of `parentId`'s children, or at the top level when parentId is null. */
export function addTask(items: ShareTask[], parentId: string | null, task: ShareTask): ShareTask[] {
  if (parentId === null) return [...items, task];
  return items.map((t) => {
    if (t.id === parentId) return { ...t, children: [...(t.children ?? []), task] };
    return t.children ? { ...t, children: addTask(t.children, parentId, task) } : t;
  });
}

export function removeTask(items: ShareTask[], id: string): ShareTask[] {
  return items
    .filter((t) => t.id !== id)
    .map((t) => (t.children ? { ...t, children: removeTask(t.children, id) } : t));
}

/** Ids from the root down to `id` (inclusive), or null when it is not in the tree. */
export function pathTo(items: ShareTask[], id: string): ShareTask[] | null {
  for (const t of items) {
    if (t.id === id) return [t];
    const below = pathTo(t.children ?? [], id);
    if (below) return [t, ...below];
  }
  return null;
}

function descendants(t: ShareTask): string[] {
  return (t.children ?? []).flatMap((c) => [c.id, ...descendants(c)]);
}

export type Tick = 'on' | 'off' | 'some';

/** How a row's checkbox shows: covered by itself or an ancestor, partly through a descendant, or not at all. */
export function tickOf(items: ShareTask[], chosen: ReadonlySet<string>, id: string): Tick {
  const path = pathTo(items, id);
  if (!path) return 'off';
  if (path.some((t) => chosen.has(t.id))) return 'on';
  const self = path[path.length - 1] as ShareTask;
  return descendants(self).some((d) => chosen.has(d)) ? 'some' : 'off';
}

/** Ticks or unticks one row, keeping the chosen set minimal (no node with one of its descendants). */
export function toggleChosen(items: ShareTask[], chosen: readonly string[], id: string): string[] {
  const set = new Set(chosen);
  const path = pathTo(items, id);
  if (!path) return [...set];
  const self = path[path.length - 1] as ShareTask;
  if (tickOf(items, set, id) !== 'on') {
    for (const d of descendants(self)) set.delete(d);
    set.add(id);
    return [...set];
  }
  // Untick: drop the covering node and tick the siblings along the way down to this row.
  const top = path.findIndex((t) => set.has(t.id));
  set.delete((path[top] as ShareTask).id);
  for (let i = top; i < path.length - 1; i++) {
    const next = path[i + 1] as ShareTask;
    for (const sib of (path[i] as ShareTask).children ?? [])
      if (sib.id !== next.id) set.add(sib.id);
  }
  return [...set];
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}
