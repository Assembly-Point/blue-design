/**
 * table-model.ts: the pure rules of the data tables: sort, filter, group, columns and the URL.
 *
 * Context: every table in @blue-design/data (DataTable, CardGrid, SheetTable) runs on these rules, so
 * they behave the same everywhere and can be tested without a browser.
 * What it implements: the Column type (id, header, how to read a value, its type, whether it can
 * sort or be edited), compareValues (blanks last, numbers as numbers, text naturally), sorting and
 * filtering, the display list (rows with group headers), virtualWindow (which rows are on screen),
 * saved column preferences (order, widths, visibility, reconciled when columns change), and the
 * encoding of sort, search and filters into URL parameters so a link restores the view.
 * Gotcha: URL and saved preferences are keyed by the table id, so renaming a table id resets them.
 */
export type SortDir = 'asc' | 'desc';
export interface SortState {
  col: string;
  dir: SortDir;
}
export type ColumnType = 'text' | 'number' | 'date' | 'bool';

export interface Column<T> {
  id: string;
  header: string;
  accessor: (row: T) => unknown;
  type?: ColumnType;
  sortable?: boolean;
  editable?: boolean;
  /** Set false to keep this column out of the filter pickers, e.g. a title whose values are all different. */
  facet?: boolean;
  /** Initial width in px. */
  width?: number;
  /** Names link to their page when they have one. */
  href?: (row: T) => string | undefined;
  render?: (row: T) => React.ReactNode;
}

export function compareValues(a: unknown, b: unknown): number {
  const an = a == null || a === '';
  const bn = b == null || b === '';
  if (an || bn) return an && bn ? 0 : an ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * First click sorts ascending, second reverses, third clears the sort (the usual table behaviour).
 * Another column always starts ascending.
 */
export function nextSort(current: SortState | null, col: string): SortState | null {
  if (current?.col !== col) return { col, dir: 'asc' };
  if (current.dir === 'asc') return { col, dir: 'desc' };
  return null;
}

export function sortRows<T>(
  rows: readonly T[],
  cols: readonly Column<T>[],
  sort: SortState | null,
): T[] {
  const out = [...rows];
  const col = sort && cols.find((c) => c.id === sort.col);
  if (!sort || !col) return out;
  const sign = sort.dir === 'desc' ? -1 : 1;
  // Array.sort is stable, so equal rows keep their order in both directions.
  return out.sort((a, b) => {
    const r = compareValues(col.accessor(a), col.accessor(b));
    return r === 0 ? 0 : sign * r;
  });
}

export function filterRows<T>(rows: readonly T[], cols: readonly Column<T>[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...rows];
  return rows.filter((r) =>
    cols.some((c) =>
      String(c.accessor(r) ?? '')
        .toLowerCase()
        .includes(q),
    ),
  );
}

export type DisplayItem<T> =
  | { kind: 'group'; key: string; count: number; collapsed: boolean }
  | { kind: 'row'; row: T; index: number };

/** A grouping the user can pick. `key` gives the group of a row; `order` sorts the group headers. */
export interface GroupMode<T> {
  id: string;
  label: string;
  key: (row: T) => string;
  /** Header order: 'desc' puts the newest ISO dates first. Default: first seen. */
  order?: 'asc' | 'desc';
}

/** Flatten rows into group headers and rows; collapsed groups keep only their header. */
export function buildDisplay<T>(
  rows: readonly T[],
  groupBy: ((row: T) => string) | undefined,
  collapsed: ReadonlySet<string>,
  order?: 'asc' | 'desc',
): DisplayItem<T>[] {
  if (!groupBy) return rows.map((row, index) => ({ kind: 'row', row, index }));
  const groups = new Map<string, T[]>();
  for (const r of rows) {
    const k = groupBy(r) || '(none)';
    const list = groups.get(k);
    if (list) list.push(r);
    else groups.set(k, [r]);
  }
  const entries = [...groups];
  if (order)
    entries.sort(([a], [b]) => (order === 'desc' ? compareValues(b, a) : compareValues(a, b)));
  const out: DisplayItem<T>[] = [];
  let index = 0;
  for (const [key, list] of entries) {
    const isCollapsed = collapsed.has(key);
    out.push({ kind: 'group', key, count: list.length, collapsed: isCollapsed });
    if (!isCollapsed) for (const row of list) out.push({ kind: 'row', row, index: index++ });
  }
  return out;
}

export interface WindowSlice {
  start: number;
  end: number;
  padTop: number;
  padBottom: number;
}

/** Which fixed-height items to render for a scroll position: 10k rows stay cheap. */
export function virtualWindow(
  scrollTop: number,
  viewport: number,
  rowH: number,
  count: number,
  overscan = 8,
): WindowSlice {
  const first = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
  const last = Math.min(count, Math.ceil((scrollTop + viewport) / rowH) + overscan);
  const start = Math.min(first, count);
  const end = Math.max(start, last);
  return { start, end, padTop: start * rowH, padBottom: (count - end) * rowH };
}

export interface ColumnPrefs {
  order: string[];
  hidden: string[];
  widths: Record<string, number>;
}

export function defaultPrefs<T>(cols: readonly Column<T>[]): ColumnPrefs {
  return { order: cols.map((c) => c.id), hidden: [], widths: {} };
}

/** Merge stored prefs with the current column set: unknown ids drop, new ones append. */
export function reconcilePrefs<T>(
  cols: readonly Column<T>[],
  stored: Partial<ColumnPrefs> | null,
): ColumnPrefs {
  const ids = cols.map((c) => c.id);
  const order = (stored?.order ?? []).filter((id) => ids.includes(id));
  for (const id of ids) if (!order.includes(id)) order.push(id);
  return {
    order,
    hidden: (stored?.hidden ?? []).filter((id) => ids.includes(id)),
    widths: stored?.widths ?? {},
  };
}

export function moveColumn(order: readonly string[], id: string, to: number): string[] {
  const from = order.indexOf(id);
  if (from < 0) return [...order];
  const out = order.filter((x) => x !== id);
  out.splice(Math.max(0, Math.min(to, out.length)), 0, id);
  return out;
}

export function clampWidth(w: number, min = 60, max = 600): number {
  return Math.max(min, Math.min(max, Math.round(w)));
}

export interface TableUrlState {
  sort: SortState | null;
  query: string;
  filters: Record<string, string>;
}

/** Encode as `<id>.s=col:dir`, `<id>.q=text`, `<id>.f.col=value` so many tables share one URL. */
export function encodeTableUrl(
  id: string,
  state: TableUrlState,
  base: URLSearchParams,
): URLSearchParams {
  const p = new URLSearchParams(base);
  for (const k of [...p.keys()])
    if (k === `${id}.s` || k === `${id}.q` || k.startsWith(`${id}.f.`)) p.delete(k);
  if (state.sort) p.set(`${id}.s`, `${state.sort.col}:${state.sort.dir}`);
  if (state.query) p.set(`${id}.q`, state.query);
  for (const [c, v] of Object.entries(state.filters)) if (v) p.set(`${id}.f.${c}`, v);
  return p;
}

export function decodeTableUrl(id: string, p: URLSearchParams): TableUrlState {
  const s = p.get(`${id}.s`);
  const [col, dir] = s?.split(':') ?? [];
  const filters: Record<string, string> = {};
  for (const [k, v] of p) if (k.startsWith(`${id}.f.`)) filters[k.slice(id.length + 3)] = v;
  return {
    sort: col && (dir === 'asc' || dir === 'desc') ? { col, dir } : null,
    query: p.get(`${id}.q`) ?? '',
    filters,
  };
}

export function applyFilters<T>(
  rows: readonly T[],
  cols: readonly Column<T>[],
  filters: Record<string, string>,
): T[] {
  const active = Object.entries(filters).filter(([, v]) => v);
  if (!active.length) return [...rows];
  // Facet filters pick one value: exact and case-insensitive, so "Paris" does not match "Paris Nord".
  return rows.filter((r) =>
    active.every(([id, v]) => {
      const c = cols.find((x) => x.id === id);
      return c
        ? String(c.accessor(r) ?? '')
            .trim()
            .toLowerCase() === v.trim().toLowerCase()
        : true;
    }),
  );
}

/** Tiny formula evaluator for the spreadsheet variant: numbers, + - * /, parentheses, cell refs like B3. */
export function evalFormula(src: string, cell: (ref: string) => number): number {
  const s = src.replace(/^=/, '').replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i];
  function expr(): number {
    let v = term();
    while (peek() === '+' || peek() === '-') v = s[i++] === '+' ? v + term() : v - term();
    return v;
  }
  function term(): number {
    let v = factor();
    while (peek() === '*' || peek() === '/') v = s[i++] === '*' ? v * factor() : v / factor();
    return v;
  }
  function factor(): number {
    if (peek() === '-') {
      i++;
      return -factor();
    }
    if (peek() === '(') {
      i++;
      const v = expr();
      if (s[i++] !== ')') throw new Error('Missing )');
      return v;
    }
    const m = /^(?:[A-Za-z]+\d+|\d+(?:\.\d+)?)/.exec(s.slice(i));
    if (!m) throw new Error(`Unexpected "${peek() ?? 'end'}"`);
    i += m[0].length;
    return /^[A-Za-z]/.test(m[0]) ? cell(m[0].toUpperCase()) : Number(m[0]);
  }
  const v = expr();
  if (i < s.length) throw new Error(`Unexpected "${s[i]}"`);
  return v;
}
