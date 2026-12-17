import { describe, expect, it } from 'vitest';
import { nextSort, sortRows } from './sort';

const rows = [
  { n: 'b10', v: 2 },
  { n: 'b2', v: 9 },
  { n: 'a', v: 2 },
];
describe('sortRows', () => {
  it('sorts numbers and keeps ties stable', () => {
    expect(sortRows(rows, 'v', 'asc').map((r) => r.n)).toEqual(['b10', 'a', 'b2']);
    expect(sortRows(rows, 'v', 'desc').map((r) => r.n)).toEqual(['b2', 'b10', 'a']);
  });
  it('sorts text naturally', () => {
    expect(sortRows(rows, 'n', 'asc').map((r) => r.n)).toEqual(['a', 'b2', 'b10']);
  });
  it('toggles direction on the same key', () => {
    expect(nextSort(null, 'v')).toEqual({ key: 'v', dir: 'asc' });
    expect(nextSort({ key: 'v', dir: 'asc' }, 'v').dir).toBe('desc');
    expect(nextSort({ key: 'v', dir: 'desc' }, 'n')).toEqual({ key: 'n', dir: 'asc' });
  });
});
