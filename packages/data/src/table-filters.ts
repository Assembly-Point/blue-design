/**
 * table-filters.ts: the pure rules of the facet filters shown above a data table.
 *
 * Context: a column with few distinct values (a city, a status, a year) gets a facet: a picker of
 * its values with how many rows hold each. Picking one value filters the table, and every picked
 * value shows as a chip that can be removed. Long free text stays search-only.
 * What it implements: facetValues (distinct values and counts, most frequent first), facetColumns
 * (which columns get a facet), and activeChips (the chips for the current filters).
 * Gotcha: filters are exact values (see applyFilters in table-model.ts). Clearing all filters is
 * just an empty filter object, so applyFilters with {} returns every row.
 */
import type { Column } from './table-model';

/** A column with more distinct values than this is search-only: a long picker helps nobody. */
export const FACET_MAX = 15;

export interface FacetValue {
  value: string;
  count: number;
}

export interface FilterChip {
  colId: string;
  header: string;
  value: string;
}

/** Distinct non-blank values of a column with the number of rows holding each, most frequent first. */
export function facetValues<T>(rows: readonly T[], col: Column<T>): FacetValue[] {
  const counts = new Map<string, number>();
  for (const r of rows) {
    const v = String(col.accessor(r) ?? '').trim();
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort(
      (a, b) => b.count - a.count || a.value.localeCompare(b.value, undefined, { numeric: true }),
    );
}

/** Columns with at least two and at most FACET_MAX distinct values get a facet. */
export function facetColumns<T>(rows: readonly T[], cols: readonly Column<T>[]): Column<T>[] {
  return cols.filter((c) => {
    if (c.facet === false) return false;
    const n = facetValues(rows, c).length;
    return n >= 2 && n <= FACET_MAX;
  });
}

/** One chip per active filter, in column order; filters on unknown columns are dropped. */
export function activeChips<T>(
  filters: Record<string, string>,
  cols: readonly Column<T>[],
): FilterChip[] {
  return cols
    .filter((c) => filters[c.id])
    .map((c) => ({ colId: c.id, header: c.header, value: filters[c.id] as string }));
}
