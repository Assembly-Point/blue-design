/**
 * DataTable.tsx: the accessible, sortable table that sits behind every chart as its text twin.
 *
 * Context: charts in @apds/charts are visual, so each one offers a "table" button in ChartShell.
 * That button opens this table with the same numbers, for screen readers, for copying values and
 * for anyone who prefers reading to looking.
 * What it implements: DataTable renders a caption (hidden visually but read by assistive tech),
 * a sticky header, and headers that are focusable buttons showing the sort direction. Sorting is
 * local state and uses sortRows and nextSort from sort.ts.
 * Gotcha: rows are plain records keyed by column key, so the data must already carry every column.
 */
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type Cell, nextSort, type SortDir, sortRows } from './sort';

export interface Column {
  key: string;
  label: string;
  numeric?: boolean;
}

/** Accessible, sortable table: the text twin of every chart. Headers are focusable buttons. */
export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: Column[];
  rows: Array<Record<string, Cell>>;
}) {
  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(null);
  const sorted = useMemo(() => (sort ? sortRows(rows, sort.key, sort.dir) : rows), [rows, sort]);
  return (
    <div className="max-h-64 overflow-auto rounded-[var(--ap-radius-sm)] border border-[var(--ap-border)]">
      <table className="w-full border-collapse text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-[var(--ap-surface)]">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={`p-0 font-medium ${c.numeric ? 'text-right' : 'text-left'}`}
                >
                  <button
                    type="button"
                    onClick={() => setSort((s) => nextSort(s, c.key))}
                    className="apc-focus inline-flex w-full items-center gap-1 px-2 py-1.5 text-[var(--ap-text-muted)] hover:text-[var(--ap-text)]"
                    style={{ justifyContent: c.numeric ? 'flex-end' : 'flex-start' }}
                  >
                    {c.label}
                    <Icon size={12} aria-hidden="true" opacity={active ? 1 : 0.5} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: rows have no stable id
            <tr key={i} className="border-t border-[var(--ap-border)]">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`px-2 py-1 tabular-nums ${c.numeric ? 'text-right' : 'text-left'}`}
                >
                  {r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
