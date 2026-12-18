/**
 * saveSnapshot.ts: the demo list as one JSON document, for the save targets and for export to a file
 *
 * Context: the demo list is saved as a JSON array of items. The same bytes go to this device, the cloud,
 * Google Drive and the file the person downloads, so the export can be re-imported by hand.
 * What it implements: snapshotOf() serialises the items, exportSnapshotBlob() wraps them in a JSON blob
 * for a download link. Both are pure so they can be tested without the DOM.
 * Gotcha: the export is the list itself (an array), not a wrapper object, so it parses to the same items.
 */
export interface SnapshotItem {
  id: string;
}

export function snapshotOf<T extends SnapshotItem>(items: Record<string, T>): string {
  return JSON.stringify(Object.values(items));
}

export function exportSnapshotBlob<T extends SnapshotItem>(items: Record<string, T>): Blob {
  return new Blob([snapshotOf(items)], { type: 'application/json' });
}

/**
 * Parses a snapshot back into items by id. Throws on anything that is not an array of objects with
 * a string id, so a bad file is refused before it can reach the store.
 */
export function parseSnapshot<T extends SnapshotItem>(raw: string): Record<string, T> {
  const list: unknown = JSON.parse(raw);
  if (!Array.isArray(list)) throw new Error('snapshot: not a list');
  const items = list.map((i) => {
    if (typeof i !== 'object' || i === null || typeof (i as SnapshotItem).id !== 'string') {
      throw new Error('snapshot: item without id');
    }
    return i as T;
  });
  return Object.fromEntries(items.map((i) => [i.id, i]));
}
