/**
 * DataTable.tsx: the main table of @blue-design/data, built for large lists that must stay fast.
 *
 * Context: apps show lists of records (people, orders, tasks, ledgers). This is the full table:
 * sort, search, filters, grouping, inline editing, a column menu, and a body that only draws the
 * rows on screen, so 10,000 rows scroll smoothly.
 * What it implements: DataTable renders the toolbar (TableToolbar), the sticky header (SortHeader),
 * and a virtualised body (useVirtual, using virtualWindow from table-model.ts). The state itself
 * lives in use-data-table.ts, so the other views (CardGrid, SheetTable) share it.
 * Gotcha: rows are fixed-height (ROW_H, 36 px), which is what makes the windowing cheap. A taller
 * row will misplace the scroll window, so keep cell content on one line or wrap inside the height.
 */
import { SearchBox } from '@blue-design/commands';
import { Rows3 } from 'lucide-react';
import { useState } from 'react';
import { useDataT } from './catalog';
import { FacetBar } from './FacetBar';
import { virtualWindow } from './table-model';
import { ColumnMenu, cellContent, EditableCell, GroupToggle, SortHeader } from './table-parts';
import { type DataTableProps, type DataTableState, useDataTable } from './use-data-table';

export const ROW_H = 36;

/** Scroll-driven window over fixed-height items so 10k rows stay cheap. */
export function useVirtual(count: number, height: number, rowH = ROW_H) {
  const [top, setTop] = useState(0);
  return {
    win: virtualWindow(top, height, rowH, count),
    onScroll: (e: React.UIEvent<HTMLElement>) => setTop(e.currentTarget.scrollTop),
  };
}

export function TableToolbar<T>({
  table,
  count,
  extra,
}: {
  table: DataTableState<T>;
  count: number;
  extra?: React.ReactNode;
}) {
  const t = useDataT();
  return (
    <>
      <div className="flex items-center gap-2 pb-2">
        <div className="min-w-0 flex-1">
          <SearchBox
            value={table.query}
            onChange={table.setQuery}
            placeholder={t('Data.Table.Search.Placeholder')}
            label={t('Data.Table.Search.Label')}
          />
        </div>
        {table.groupModes.length > 0 && (
          <label className="flex items-center gap-1 text-xs whitespace-nowrap text-mute">
            <Rows3 aria-hidden size={14} />
            <span className="sr-only sm:not-sr-only">{t('Data.Table.GroupBy.Label')}</span>
            <select
              value={table.groupId}
              onChange={(e) => table.setGroupId(e.currentTarget.value)}
              className="rounded-blue-design border border-line bg-bg px-1.5 py-1 text-xs text-fg"
            >
              <option value="none">{t('Data.Table.GroupBy.None')}</option>
              {table.groupModes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="hidden text-xs whitespace-nowrap text-mute sm:inline" aria-live="polite">
          {t('Data.Table.Rows.Count', { count })}
        </span>
        {extra}
        <ColumnMenu table={table} />
      </div>
      <FacetBar table={table} />
    </>
  );
}

/** Ledger variant: dense, ruled rows, grouped sections, inline edit, virtualised body. */
export function DataTable<T>(props: DataTableProps<T>) {
  const t = useDataT();
  const table = useDataTable(props);
  const { rowId, onEdit, height = 420 } = props;
  const emptyText = props.emptyText ?? t('Data.Table.Empty');
  const { win, onScroll } = useVirtual(table.display.length, height);
  const slice = table.display.slice(win.start, win.end);
  const span = table.visible.length;
  return (
    <section aria-label={`${props.id} table`} className="text-fg">
      <TableToolbar table={table} count={table.processed.length} />
      <div
        onScroll={onScroll}
        style={{ maxHeight: height }}
        className="overflow-auto rounded-blue-design border border-line bg-bg"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scroll region must be keyboard reachable
        tabIndex={0}
      >
        <table
          className="w-full border-collapse text-sm"
          style={{ tableLayout: 'fixed', minWidth: span * 120 }}
        >
          <thead className="sticky top-0 z-10">
            <tr>
              {table.visible.map((c) => (
                <SortHeader
                  key={c.id}
                  col={c}
                  sort={table.sort}
                  onSort={table.toggleSort}
                  width={table.widthOf(c)}
                  onResize={(w) => table.resize(c.id, w)}
                  draggable
                  pinned={c.id === table.visible[0]?.id}
                  onDropOn={(from) => table.reorder(from, table.prefs.order.indexOf(c.id))}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {win.padTop > 0 && (
              <tr aria-hidden style={{ height: win.padTop }}>
                <td colSpan={span} />
              </tr>
            )}
            {slice.map((item, i) =>
              item.kind === 'group' ? (
                <tr key={`g-${item.key}`} style={{ height: ROW_H }} className="bg-panel">
                  <td colSpan={span} className="bg-panel px-3">
                    {/* A sticky cell as wide as the row cannot move, so the label itself sticks. */}
                    <div className="sticky left-0 inline-flex bg-panel">
                      <GroupToggle
                        label={item.key}
                        count={item.count}
                        collapsed={item.collapsed}
                        onToggle={() => table.toggleGroup(item.key)}
                      />
                    </div>
                  </td>
                </tr>
              ) : (
                <tr
                  key={rowId(item.row)}
                  style={{ height: ROW_H }}
                  className="border-b border-line/60 hover:bg-fg/5 active:bg-fg/10"
                  data-index={win.start + i}
                >
                  {table.visible.map((c) => (
                    <td
                      key={c.id}
                      className={`truncate px-3 py-1.5 ${c.id === table.visible[0]?.id ? 'sticky left-0 bg-bg' : ''}`}
                    >
                      <EditableCell
                        editable={!!c.editable && !!onEdit}
                        value={String(c.accessor(item.row) ?? '')}
                        display={cellContent(c, item.row)}
                        onCommit={(v) => onEdit?.(item.row, c.id, v)}
                      />
                    </td>
                  ))}
                </tr>
              ),
            )}
            {win.padBottom > 0 && (
              <tr aria-hidden style={{ height: win.padBottom }}>
                <td colSpan={span} />
              </tr>
            )}
          </tbody>
        </table>
        {table.display.length === 0 && (
          <p className="p-6 text-center text-sm text-mute">{emptyText}</p>
        )}
      </div>
    </section>
  );
}
