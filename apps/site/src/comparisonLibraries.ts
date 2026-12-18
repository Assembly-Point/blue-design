/**
 * comparisonLibraries.ts: which design systems the Comparisons page shows, and how that choice is kept in the URL.
 *
 * Where it lives: apps/site/src, used by LibraryPicker.tsx and the Comparisons page.
 * Problem: the page compares Blue Design with four systems at once, which is more than a reader wants to scroll
 * through. Alex wants to see all of them, or pick some, and a link must restore the same choice.
 * What it does: lists the libraries, reads the enabled ones from `?libs=` (absent means all on), and writes
 * the value back. All on means no parameter, so the plain URL stays clean.
 * Gotcha: the names must match the `name` prop of each demo's Pair, which is how a row finds its library.
 */

export const LIBRARIES = [
  { id: 'shadcn', name: 'shadcn/ui' },
  { id: 'mui', name: 'MUI' },
  { id: 'chakra', name: 'Chakra UI' },
  { id: 'antd', name: 'Ant Design' },
] as const;

export type LibraryId = (typeof LIBRARIES)[number]['id'];

const ALL_IDS: LibraryId[] = LIBRARIES.map((l) => l.id);

/** Enabled libraries from a query string. No `libs` parameter means every library is on. */
export function parseLibraries(search: string): Set<LibraryId> {
  const raw = new URLSearchParams(search).get('libs');
  if (raw === null) return new Set(ALL_IDS);
  const wanted = new Set(raw.split(',').map((s) => s.trim()));
  return new Set(ALL_IDS.filter((id) => wanted.has(id)));
}

/** The `libs` value for a set, or null when every library is on (the parameter is then left out). */
export function serializeLibraries(on: ReadonlySet<LibraryId>): string | null {
  if (ALL_IDS.every((id) => on.has(id))) return null;
  return ALL_IDS.filter((id) => on.has(id)).join(',');
}

/** The library id for a display name such as "MUI". Unknown names return undefined and are never hidden. */
export function libraryIdForName(name: string): LibraryId | undefined {
  return LIBRARIES.find((l) => l.name === name)?.id;
}
