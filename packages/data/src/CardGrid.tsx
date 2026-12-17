import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useDataT } from './catalog';
import { cellContent, IconButton, SearchBox } from './table-parts';
import { type DataTableProps, useDataTable } from './use-data-table';

/** Card grid variant, mobile first: one column on a phone, more as the width allows. The sort control mirrors the table headers. */
export function CardGrid<T>(props: DataTableProps<T>) {
  const t = useDataT();
  const table = useDataTable(props);
  const { rowId } = props;
  const emptyText = props.emptyText ?? t('nothingMatches');
  const [first, ...rest] = table.visible;
  const sortable = table.ordered.filter((c) => c.sortable !== false);
  const Dir = !table.sort ? ArrowUpDown : table.sort.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <section aria-label={`${props.id} cards`} className="text-fg">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <SearchBox value={table.query} onChange={table.setQuery} />
        <label className="flex items-center gap-1 text-xs text-mute">
          {t('sort')}
          <select
            value={table.sort?.col ?? ''}
            onChange={(e) => e.target.value && table.toggleSort(e.target.value)}
            className="rounded-apds-sm border border-line bg-bg px-2 py-1.5 text-sm text-fg"
          >
            <option value="">{t('none')}</option>
            {sortable.map((c) => (
              <option key={c.id} value={c.id}>
                {c.header}
              </option>
            ))}
          </select>
        </label>
        <IconButton
          icon={<Dir className="size-4" />}
          label={table.sort ? t('reverseSort', { dir: table.sort.dir }) : t('sort')}
          disabled={!table.sort}
          onClick={() => table.sort && table.toggleSort(table.sort.col)}
        />
      </div>
      <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {table.processed.map((row) => (
          <li
            key={rowId(row)}
            className="rounded-apds border border-line bg-panel p-3 transition-colors hover:border-acc"
          >
            {first && <div className="truncate font-semibold">{cellContent(first, row)}</div>}
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {rest.map((c) => (
                <div key={c.id} className="contents">
                  <dt className="text-mute">{c.header}</dt>
                  <dd className="m-0 truncate text-right">{cellContent(c, row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {table.processed.length === 0 && (
        <p className="p-6 text-center text-sm text-mute">{emptyText}</p>
      )}
    </section>
  );
}
