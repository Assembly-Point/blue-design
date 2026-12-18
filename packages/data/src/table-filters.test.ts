import { describe, expect, it } from 'vitest';
import { activeChips, facetColumns, facetValues } from './table-filters';
import { applyFilters, type Column, decodeTableUrl, encodeTableUrl } from './table-model';

interface R {
  name: string;
  city: string;
  note: string;
}
const rows: R[] = [
  { name: 'Ana', city: 'Paris', note: 'a' },
  { name: 'Ben', city: 'Paris Nord', note: 'b' },
  { name: 'Cy', city: 'Lyon', note: 'c' },
  { name: 'Di', city: 'Paris', note: 'd' },
  { name: 'Ed', city: '', note: 'e' },
];
const cols: Column<R>[] = [
  { id: 'name', header: 'Nom', accessor: (r) => r.name },
  { id: 'city', header: 'Ville', accessor: (r) => r.city },
];

const names = (out: R[]) => out.map((r) => r.name);

describe('table filters', () => {
  it('counts distinct non-blank values, most frequent first', () => {
    expect(facetValues(rows, cols[1] as Column<R>)).toEqual([
      { value: 'Paris', count: 2 },
      { value: 'Lyon', count: 1 },
      { value: 'Paris Nord', count: 1 },
    ]);
  });

  it('gives a facet only to columns with two to FACET_MAX values', () => {
    const many: R[] = Array.from({ length: 20 }, (_, i) => ({
      name: `n${i}`,
      city: 'x',
      note: `v${i}`,
    }));
    const noteCol: Column<R> = { id: 'note', header: 'Note', accessor: (r) => r.note };
    const sameCol: Column<R> = { id: 'same', header: 'Same', accessor: () => 'x' };
    // city has 3 values, name and note 5 each: all three get a facet.
    expect(facetColumns(rows, [...cols, noteCol]).map((c) => c.id)).toEqual([
      'name',
      'city',
      'note',
    ]);
    // one value (sameCol) and twenty values (noteCol) get none.
    expect(facetColumns(many, [sameCol, noteCol])).toEqual([]);
  });

  it('filters rows to one exact value, case-insensitively', () => {
    expect(names(applyFilters(rows, cols, { city: 'paris' }))).toEqual(['Ana', 'Di']);
  });

  it('combines facet filters across columns', () => {
    expect(names(applyFilters(rows, cols, { city: 'Paris', name: 'Di' }))).toEqual(['Di']);
  });

  it('clearing all filters returns every row', () => {
    expect(applyFilters(rows, cols, {})).toHaveLength(rows.length);
    expect(applyFilters(rows, cols, { city: '' })).toHaveLength(rows.length);
  });

  it('lists one chip per active filter in column order', () => {
    expect(activeChips({ city: 'Lyon', name: '', ghost: 'x' }, cols)).toEqual([
      { colId: 'city', header: 'Ville', value: 'Lyon' },
    ]);
  });

  it('restores the same rows from the URL state', () => {
    const state = { sort: null, query: '', filters: { city: 'Paris' } };
    const url = encodeTableUrl('t', state, new URLSearchParams('keep=1'));
    const back = decodeTableUrl('t', url);
    expect(back.filters).toEqual({ city: 'Paris' });
    expect(names(applyFilters(rows, cols, back.filters))).toEqual(['Ana', 'Di']);
  });
});

describe('facet opt-out', () => {
  it('keeps a column with facet false out of the pickers even when it has few values', () => {
    const rows: R[] = [
      { name: 'a', city: 'x', note: 'p' },
      { name: 'b', city: 'y', note: 'q' },
    ];
    const title: Column<R> = { id: 'name', header: 'Name', accessor: (r) => r.name, facet: false };
    const city: Column<R> = { id: 'city', header: 'City', accessor: (r) => r.city };
    expect(facetColumns(rows, [title, city]).map((c) => c.id)).toEqual(['city']);
  });
});
