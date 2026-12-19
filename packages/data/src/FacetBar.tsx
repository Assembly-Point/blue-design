/**
 * FacetBar.tsx: the row of facet pickers and filter chips above a data table.
 *
 * Context: TableToolbar shows this under the search box. Each column with a few distinct values
 * gets a picker, and each active filter shows as a chip that removes it. "Clear" drops them all.
 * What it implements: the pickers and chips call the table state (setFilter, clearFilters); the
 * rules (which columns, which values, which chips) live in table-filters.ts.
 * Gotcha: chips and pickers are 44 px tall on phones (tap targets) and wrap onto new lines, never
 * crop. The bar renders nothing when there is no facet and no active filter.
 */
import { Filter, FilterX, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useDataT } from './catalog';
import { activeChips, facetColumns, facetValues } from './table-filters';
import type { DataTableState } from './use-data-table';

// 44 px on touch widths, never under the WCAG 2.5.8 floor of 24 px on desktop.
const TAP = 'min-h-11 sm:min-h-6';

export function FacetBar<T>({ table }: { table: DataTableState<T> }) {
  const t = useDataT();
  const [foldOpen, setFoldOpen] = useState(false);
  const panelId = useId();
  const facets = useMemo(
    () => facetColumns(table.allRows, table.visible),
    [table.allRows, table.visible],
  );
  const chips = activeChips(table.filters, table.visible);
  if (facets.length === 0 && chips.length === 0) return null;
  // On phones the pickers fold behind one button, so ten facets do not push the rows down.
  // Chips and "Clear" stay visible, because they show what is filtering the rows right now.
  return (
    <div className="flex flex-wrap items-center gap-2 pb-2">
      {facets.length > 0 && (
        <button
          type="button"
          aria-expanded={foldOpen}
          aria-controls={panelId}
          onClick={() => setFoldOpen((open) => !open)}
          className={`${TAP} inline-flex items-center gap-1 rounded-blue-design border border-line bg-bg px-2 text-xs text-fg hover:bg-acc/10 sm:hidden active:bg-acc/20`}
        >
          <Filter aria-hidden size={14} />
          {t('Data.Table.Filter.Open')}
          {chips.length > 0 && <span className="text-mute">{chips.length}</span>}
        </button>
      )}
      <div
        id={panelId}
        className={`${foldOpen ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-2 sm:flex sm:w-auto`}
      >
        {facets.map((c) => (
          <label
            key={c.id}
            className="flex min-w-0 flex-col gap-0.5 text-xs text-mute sm:flex-row sm:items-center sm:gap-1"
          >
            <span className="whitespace-nowrap">{c.header}</span>
            <select
              value={table.filters[c.id] ?? ''}
              onChange={(e) => table.setFilter(c.id, e.currentTarget.value)}
              className={`${TAP} max-w-40 min-w-0 truncate rounded-blue-design border border-line bg-bg px-1.5 py-1 text-xs text-fg`}
            >
              <option value="">{t('Data.Table.Filter.All', { name: c.header })}</option>
              {facetValues(table.allRows, c).map((f) => (
                <option key={f.value} value={f.value}>
                  {`${f.value} (${f.count})`}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {chips.map((chip) => (
        <button
          key={chip.colId}
          type="button"
          onClick={() => table.setFilter(chip.colId, '')}
          aria-label={t('Data.Table.Filter.Remove', { name: chip.header })}
          className={`${TAP} inline-flex max-w-full items-center gap-1 rounded-full border border-acc bg-acc/10 px-2.5 text-xs text-fg hover:bg-acc/20 active:bg-acc/40`}
        >
          <span className="truncate">
            {t('Data.Table.Filter.Chip', { name: chip.header, value: chip.value })}
          </span>
          <X aria-hidden size={12} className="shrink-0 text-mute" />
        </button>
      ))}
      {chips.length > 0 && (
        <button
          type="button"
          onClick={table.clearFilters}
          className={`${TAP} inline-flex items-center gap-1 rounded-blue-design-sm px-2 text-xs text-mute hover:text-fg hover:bg-ap-hover active:bg-ap-press`}
        >
          <FilterX aria-hidden size={14} />
          {t('Data.Table.Filter.Clear')}
        </button>
      )}
    </div>
  );
}
