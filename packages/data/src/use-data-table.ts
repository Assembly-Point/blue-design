/**
 * use-data-table.ts: the React hook that holds the state of every data table in @blue-design/data.
 *
 * Context: DataTable, CardGrid and SheetTable all show the same rows with the same sort, search,
 * filters and column layout. Instead of each one keeping its own copy, they call this hook, which
 * owns the state and returns it in one object.
 * What it implements: useDataTable takes the DataTableProps (a stable id, the rows, the columns,
 * how to read each row's id, optional grouping and editing) and returns the processed rows, the
 * visible columns in order, the sort, the search text, the filters, and the handlers to change
 * them. The state is saved per table id in localStorage, and mirrored into the page URL (unless
 * urlSync is false), so a shared link opens the same view.
 * Gotcha: keep the id unique per table. It keys both the saved layout and the URL parameters.
 */
import { registerKey } from '@blue-design/core/storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  applyFilters,
  buildDisplay,
  type Column,
  type ColumnPrefs,
  clampWidth,
  decodeTableUrl,
  defaultPrefs,
  encodeTableUrl,
  filterRows,
  type GroupMode,
  moveColumn,
  nextSort,
  reconcilePrefs,
  type SortState,
  sortRows,
} from './table-model';

export interface DataTableProps<T> {
  /** Stable table id: keys the saved column layout and the URL parameters. */
  id: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowId: (row: T) => string;
  groupBy?: (row: T) => string;
  /** Groupings the user can pick from the toolbar. The first one is the default; "none" is always offered. */
  groupModes?: readonly GroupMode<T>[];
  onEdit?: (row: T, columnId: string, value: string) => void;
  /** Mirror sort, search and filters into the page URL. Default true. */
  urlSync?: boolean;
  /** Scroll viewport height in px for the virtualised body. */
  height?: number;
  emptyText?: string;
}

/** One entry per table id: `apds.table.<id>`. */
const tablePrefs = registerKey<Partial<ColumnPrefs> | null>({
  key: 'apds.table.',
  version: 1,
  label: 'Table column layout',
  fallback: null,
  format: 'json',
  prefix: true,
});

/** One entry per table id: `apds.tablefilters.<id>`. The facet filters stay after a reload. */
const tableFilters = registerKey<Record<string, string>>({
  key: 'apds.tablefilters.',
  version: 1,
  label: 'Table filters',
  fallback: {},
  format: 'json',
  prefix: true,
});

function loadFilters<T>(id: string, cols: readonly Column<T>[]): Record<string, string> {
  try {
    const stored = tableFilters.at(id).get() ?? {};
    return Object.fromEntries(
      Object.entries(stored).filter(
        ([cid, v]) => typeof v === 'string' && cols.some((c) => c.id === cid),
      ),
    );
  } catch {
    return {};
  }
}

function loadPrefs<T>(id: string, cols: readonly Column<T>[]): ColumnPrefs {
  try {
    return reconcilePrefs(cols, tablePrefs.at(id).get());
  } catch {
    return defaultPrefs(cols);
  }
}

export function useDataTable<T>(props: DataTableProps<T>) {
  const { id, rows, columns, groupBy: fixedGroupBy, groupModes = [], urlSync = true } = props;
  const [prefs, setPrefs] = useState(() => loadPrefs(id, columns));
  const initial = useMemo(
    () =>
      urlSync && typeof location !== 'undefined'
        ? decodeTableUrl(id, new URLSearchParams(location.search))
        : { sort: null, query: '', filters: {} },
    [id, urlSync],
  );
  const [sort, setSort] = useState<SortState | null>(initial.sort);
  const [query, setQuery] = useState(initial.query);
  // A link with filters wins; otherwise the filters the user left on this table come back.
  const [filters, setFilters] = useState<Record<string, string>>(() =>
    Object.keys(initial.filters).length ? initial.filters : loadFilters(id, columns),
  );
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [groupId, setGroupId] = useState<string>(groupModes[0]?.id ?? 'fixed');
  const groupMode = groupModes.find((m) => m.id === groupId);
  const groupBy = groupMode?.key ?? (groupId === 'none' ? undefined : fixedGroupBy);

  useEffect(() => {
    // Quota or private mode: the layout stays for this session only.
    tablePrefs.at(id).set(prefs);
  }, [id, prefs]);

  useEffect(() => {
    tableFilters.at(id).set(filters);
  }, [id, filters]);

  useEffect(() => {
    if (!urlSync) return;
    const next = encodeTableUrl(id, { sort, query, filters }, new URLSearchParams(location.search));
    const qs = next.toString();
    history.replaceState(
      history.state,
      '',
      `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`,
    );
  }, [id, urlSync, sort, query, filters]);

  const ordered = useMemo(
    () =>
      prefs.order
        .map((cid) => columns.find((c) => c.id === cid))
        .filter((c): c is Column<T> => !!c),
    [prefs.order, columns],
  );
  const visible = useMemo(
    () => ordered.filter((c) => !prefs.hidden.includes(c.id)),
    [ordered, prefs.hidden],
  );

  const processed = useMemo(
    () => sortRows(applyFilters(filterRows(rows, columns, query), columns, filters), columns, sort),
    [rows, columns, query, filters, sort],
  );
  const display = useMemo(
    () => buildDisplay(processed, groupBy, collapsed, groupMode?.order),
    [processed, groupBy, collapsed, groupMode?.order],
  );

  const toggleSort = useCallback((col: string) => setSort((s) => nextSort(s, col)), []);
  const toggleGroup = useCallback(
    (key: string) =>
      setCollapsed((c) => {
        const n = new Set(c);
        if (!n.delete(key)) n.add(key);
        return n;
      }),
    [],
  );
  const toggleHidden = useCallback(
    (cid: string) =>
      setPrefs((p) => ({
        ...p,
        hidden: p.hidden.includes(cid) ? p.hidden.filter((x) => x !== cid) : [...p.hidden, cid],
      })),
    [],
  );
  const reorder = useCallback(
    (cid: string, to: number) => setPrefs((p) => ({ ...p, order: moveColumn(p.order, cid, to) })),
    [],
  );
  const resize = useCallback(
    (cid: string, w: number) =>
      setPrefs((p) => ({ ...p, widths: { ...p.widths, [cid]: clampWidth(w) } })),
    [],
  );
  const setFilter = useCallback(
    (cid: string, v: string) => setFilters((f) => ({ ...f, [cid]: v })),
    [],
  );
  const clearFilters = useCallback(() => setFilters({}), []);
  const widthOf = (c: Column<T>) => prefs.widths[c.id] ?? c.width ?? 160;

  return {
    prefs,
    ordered,
    visible,
    processed,
    display,
    sort,
    query,
    filters,
    collapsed,
    groupModes,
    groupId,
    setGroupId,
    toggleSort,
    setQuery,
    setFilter,
    clearFilters,
    allRows: rows,
    toggleGroup,
    toggleHidden,
    reorder,
    resize,
    widthOf,
    resetPrefs: () => setPrefs(defaultPrefs(columns)),
  };
}

export type DataTableState<T> = ReturnType<typeof useDataTable<T>>;
