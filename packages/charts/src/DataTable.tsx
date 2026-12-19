/**
 * DataTable.tsx: the accessible, sortable table that sits behind every chart as its text twin.
 *
 * Context: charts in @blue-design/charts are visual, so each one offers a "table" button in ChartShell.
 * That button opens this table with the same numbers, for screen readers, for copying values and
 * for anyone who prefers reading to looking.
 * What it implements: DataTable renders a caption (hidden visually but read by assistive tech),
 * headers that are focusable buttons showing the sort direction. Sorting is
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
    <div className="max-h-64 overflow-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={`h-10 border-b border-[var(--ap-border)] p-0 font-medium ${c.numeric ? 'text-right' : 'text-left'}`}
                >
                  <button
                    type="button"
                    onClick={() => setSort((s) => nextSort(s, c.key))}
                    className="apc-focus inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[var(--ap-text-muted)] hover:bg-[color-mix(in_srgb,var(--ap-text)_8%,transparent)] hover:text-[var(--ap-text)] active:bg-[color-mix(in_srgb,var(--ap-text)_16%,transparent)]"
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
            <tr
              // biome-ignore lint/suspicious/noArrayIndexKey: rows have no stable id
              key={i}
              className="border-b border-[var(--ap-border)] hover:bg-[color-mix(in_srgb,var(--ap-text)_6%,transparent)] active:bg-[color-mix(in_srgb,var(--ap-text)_12%,transparent)]"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`p-2 tabular-nums ${c.numeric ? 'text-right' : 'text-left'}`}
                >
                  {typeof r[c.key] === 'number'
                    ? (r[c.key] as number).toLocaleString('en-US')
                    : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
