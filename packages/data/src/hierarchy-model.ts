/**
 * hierarchy-model.ts: the pure rules of the flat hierarchy list (search and keyboard movement).
 *
 * Context: Hierarchy.tsx lists the objects of a scene, one per row. Its search and its arrow-key
 * movement are plain functions so they can be tested without rendering.
 * What it implements: filterHierarchy keeps the rows whose label contains the query (case-insensitive,
 * an empty query keeps everything), and nextHierarchyId gives the id that an arrow, Home or End key
 * moves the selection to.
 * Gotcha: the list keeps the order it was given. Sorting is the caller's job, so an outliner can keep
 * the order of the scene it shows.
 */

export function filterHierarchy<T extends { label: string }>(
  items: readonly T[],
  query: string,
): T[] {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [...items];
  return items.filter((item) => item.label.toLocaleLowerCase().includes(q));
}

/** The id the selection moves to for a key, or null when the key does nothing here. */
export function nextHierarchyId(
  ids: readonly string[],
  current: string | null,
  key: string,
): string | null {
  if (ids.length === 0) return null;
  const index = current === null ? -1 : ids.indexOf(current);
  switch (key) {
    case 'ArrowDown':
      return ids[Math.min(index + 1, ids.length - 1)] ?? null;
    case 'ArrowUp':
      return ids[Math.max(index - 1, 0)] ?? null;
    case 'Home':
      return ids[0] ?? null;
    case 'End':
      return ids[ids.length - 1] ?? null;
    default:
      return null;
  }
}
