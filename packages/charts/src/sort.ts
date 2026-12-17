export type Cell = string | number;
export type SortDir = 'asc' | 'desc';

/** Stable sort of rows by one column; numbers numerically, text with locale compare. */
export function sortRows<T extends Record<string, Cell>>(
  rows: T[],
  key: string,
  dir: SortDir,
): T[] {
  const m = dir === 'asc' ? 1 : -1;
  return rows
    .map((r, i) => [r, i] as const)
    .sort(([a, ai], [b, bi]) => {
      const x = a[key] ?? '';
      const y = b[key] ?? '';
      const c =
        typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y), undefined, { numeric: true });
      return c !== 0 ? c * m : ai - bi;
    })
    .map(([r]) => r);
}

/** First click sorts ascending, second click reverses, another column starts ascending. */
export function nextSort(
  cur: { key: string; dir: SortDir } | null,
  key: string,
): { key: string; dir: SortDir } {
  if (cur?.key === key) return { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' };
  return { key, dir: 'asc' };
}
