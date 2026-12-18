import { describe, expect, it } from 'vitest';
import {
  buildDisplay,
  type Column,
  decodeTableUrl,
  encodeTableUrl,
  evalFormula,
  filterRows,
  moveColumn,
  nextSort,
  reconcilePrefs,
  sortRows,
  virtualWindow,
} from './table-model';

interface R {
  n: string;
  v: number | null;
  g: string;
}
const cols: Column<R>[] = [
  { id: 'n', header: 'N', accessor: (r) => r.n },
  { id: 'v', header: 'V', accessor: (r) => r.v, type: 'number' },
];
const rows: R[] = [
  { n: 'b10', v: 3, g: 'x' },
  { n: 'b2', v: null, g: 'y' },
  { n: 'a', v: 1, g: 'x' },
];

describe('table model', () => {
  it('cycles sort asc, desc, then clears', () => {
    const a = nextSort(null, 'n');
    expect(a).toEqual({ col: 'n', dir: 'asc' });
    expect(nextSort(a, 'n')?.dir).toBe('desc');
    expect(nextSort(nextSort(a, 'n'), 'v')).toEqual({ col: 'v', dir: 'asc' });
    expect(nextSort(nextSort(a, 'n'), 'n')).toBeNull();
  });
  it('sorts naturally with empties last', () => {
    expect(sortRows(rows, cols, { col: 'n', dir: 'asc' }).map((r) => r.n)).toEqual([
      'a',
      'b2',
      'b10',
    ]);
    expect(sortRows(rows, cols, { col: 'v', dir: 'asc' }).map((r) => r.v)).toEqual([1, 3, null]);
  });
  it('filters across columns', () => {
    expect(filterRows(rows, cols, 'B1')).toHaveLength(1);
  });
  it('groups and collapses', () => {
    const d = buildDisplay(rows, (r) => r.g, new Set(['x']));
    expect(d.map((i) => i.kind)).toEqual(['group', 'group', 'row']);
  });
  it('returns a flat list when no grouping is chosen', () => {
    const d = buildDisplay(rows, undefined, new Set());
    expect(d.every((i) => i.kind === 'row')).toBe(true);
    expect(d).toHaveLength(rows.length);
  });
  it('orders date group headers newest first when asked', () => {
    const dated = [
      { n: 'a', v: 1, g: '2026-01-02' },
      { n: 'b', v: 2, g: '2026-03-09' },
      { n: 'c', v: 3, g: '2025-12-31' },
    ];
    const keys = (order?: 'asc' | 'desc') =>
      buildDisplay(dated, (r) => r.g, new Set(), order)
        .filter((i) => i.kind === 'group')
        .map((i) => i.key);
    expect(keys('desc')).toEqual(['2026-03-09', '2026-01-02', '2025-12-31']);
    expect(keys('asc')).toEqual(['2025-12-31', '2026-01-02', '2026-03-09']);
    expect(keys()).toEqual(['2026-01-02', '2026-03-09', '2025-12-31']);
  });
  it('windows 10k rows', () => {
    const w = virtualWindow(5000, 400, 40, 10000, 2);
    expect(w.end - w.start).toBeLessThan(20);
    expect(w.padTop + (w.end - w.start) * 40 + w.padBottom).toBe(400000);
  });
  it('round-trips URL state per table id', () => {
    const state = { sort: { col: 'n', dir: 'desc' as const }, query: 'hi', filters: { v: '3' } };
    const p = encodeTableUrl('t', state, new URLSearchParams('keep=1'));
    expect(p.get('keep')).toBe('1');
    expect(decodeTableUrl('t', p)).toEqual(state);
    expect(decodeTableUrl('other', p).sort).toBeNull();
  });
  it('reconciles stored prefs and moves columns', () => {
    expect(reconcilePrefs(cols, { order: ['zz', 'v'], hidden: ['zz'] }).order).toEqual(['v', 'n']);
    expect(moveColumn(['a', 'b', 'c'], 'a', 2)).toEqual(['b', 'c', 'a']);
  });
  it('evaluates formulas', () => {
    expect(evalFormula('=2+3*(4-1)', () => 0)).toBe(11);
    expect(evalFormula('=A1*2+B2', (r) => (r === 'A1' ? 5 : 1))).toBe(11);
    expect(() => evalFormula('=2+', () => 0)).toThrow();
  });
});
