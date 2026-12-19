/**
 * SheetTable.tsx: the spreadsheet look of a data table, with A1 cell references and a formula bar.
 *
 * Context: some users think in spreadsheets, so @blue-design/data offers this variant of the same table
 * (see DataTable.tsx and use-data-table.ts) for lists that people want to calculate over.
 * What it implements: SheetTable shows the columns as letters and the rows as numbers, lets the
 * user select a cell and edit it in a formula bar, and scrolls through the rows with the same
 * windowing as the main table. A value that starts with = is evaluated when it is committed,
 * with evalFormula from table-model.ts, which reads the numbers of other cells by reference.
 */
import { Check, Sigma, X } from 'lucide-react';
import { useState } from 'react';
import { useDataT } from './catalog';
import { ROW_H, TableToolbar, useVirtual } from './DataTable';
import { evalFormula } from './table-model';
import { cellContent, IconButton, SortHeader } from './table-parts';
import { type DataTableProps, useDataTable } from './use-data-table';

const colLetter = (i: number) => String.fromCharCode(65 + (i % 26));

/** Spreadsheet-like variant: A1 grid, row numbers, formula bar. A value starting with = is evaluated on commit. */
export function SheetTable<T>(props: DataTableProps<T>) {
  const t = useDataT();
  const table = useDataTable(props);
  const { onEdit, height = 420 } = props;
  const [sel, setSel] = useState<{ row: number; col: number } | null>(null);
  const [draft, setDraft] = useState('');
  const rows = table.processed;
  const { win, onScroll } = useVirtual(rows.length, height);

  const rawAt = (r: number, c: number) => {
    const col = table.visible[c];
    const row = rows[r];
    return col && row ? col.accessor(row) : undefined;
  };
  // A1 style lookup; row 1 is the first data row.
  const refValue = (ref: string) => {
    const m = /^([A-Z]+)(\d+)$/.exec(ref);
    if (!m) return 0;
    const v = Number(rawAt(Number(m[2]) - 1, (m[1] ?? 'A').charCodeAt(0) - 65));
    return Number.isFinite(v) ? v : 0;
  };
  const select = (r: number, c: number) => {
    setSel({ row: r, col: c });
    setDraft(String(rawAt(r, c) ?? ''));
  };
  const [error, setError] = useState('');
  const commit = () => {
    if (!sel) return;
    const col = table.visible[sel.col];
    const row = rows[sel.row];
    if (!col || !row || !col.editable) return;
    try {
      const out = draft.startsWith('=') ? String(evalFormula(draft, refValue)) : draft;
      setError('');
      onEdit?.(row, col.id, out);
      setDraft(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Data.Sheet.Formula.Error'));
    }
  };
  const move = (e: React.KeyboardEvent) => {
    if (!sel) return;
    const d = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    select(
      Math.max(0, Math.min(rows.length - 1, sel.row + (d[0] ?? 0))),
      Math.max(0, Math.min(table.visible.length - 1, sel.col + (d[1] ?? 0))),
    );
  };
  const selCol = sel && table.visible[sel.col];

  return (
    <section aria-label={`${props.id} sheet`} className="text-fg">
      <TableToolbar table={table} count={rows.length} />
      <div className="mb-2 flex items-center gap-2 rounded-blue-design-sm border border-line bg-panel px-2 py-1">
        <span className="w-12 text-center font-mono text-xs text-mute" aria-live="polite">
          {sel && selCol ? `${colLetter(sel.col)}${sel.row + 1}` : '--'}
        </span>
        <Sigma className="size-4 text-mute" aria-hidden />
        <input
          aria-label={t('Data.Sheet.FormulaBar.Label')}
          value={draft}
          disabled={!selCol?.editable}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape' && sel) select(sel.row, sel.col);
          }}
          placeholder={t('Data.Sheet.FormulaBar.Placeholder')}
          className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none disabled:opacity-60"
        />
        <IconButton
          icon={<Check className="size-4" />}
          label={t('Data.Sheet.Apply.Action')}
          onClick={commit}
          disabled={!selCol?.editable}
        />
        <IconButton
          icon={<X className="size-4" />}
          label={t('Data.Sheet.Cancel.Action')}
          onClick={() => sel && select(sel.row, sel.col)}
          disabled={!sel}
        />
      </div>
      {error && (
        <p role="alert" className="pb-1 text-xs text-bad">
          {error}
        </p>
      )}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: arrow keys bubble up from the cell buttons */}
      <div
        role="presentation"
        onScroll={onScroll}
        onKeyDown={move}
        style={{ maxHeight: height }}
        className="overflow-auto border border-line bg-bg"
      >
        <table className="border-collapse text-sm" style={{ tableLayout: 'fixed' }}>
          <thead className="sticky top-0 z-10">
            <tr>
              <th
                className="w-10 border border-line bg-panel"
                aria-label={t('Data.Sheet.Row.Label')}
              />
              {table.visible.map((c) => (
                <SortHeader
                  key={c.id}
                  col={c}
                  sort={table.sort}
                  onSort={table.toggleSort}
                  width={table.widthOf(c)}
                  onResize={(w) => table.resize(c.id, w)}
                  draggable
                  onDropOn={(from) => table.reorder(from, table.prefs.order.indexOf(c.id))}
                />
              ))}
            </tr>
            <tr>
              <th className="border border-line bg-panel" />
              {table.visible.map((c, i) => (
                <th
                  key={c.id}
                  className="border border-line bg-panel py-0.5 text-center font-mono text-[10px] font-normal text-mute"
                >
                  {colLetter(i)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {win.padTop > 0 && <tr aria-hidden style={{ height: win.padTop }} />}
            {rows.slice(win.start, win.end).map((row, k) => {
              const r = win.start + k;
              return (
                <tr key={props.rowId(row)} style={{ height: ROW_H }}>
                  <th
                    scope="row"
                    className="border border-line bg-panel text-center font-mono text-[10px] font-normal text-mute"
                  >
                    {r + 1}
                  </th>
                  {table.visible.map((c, ci) => {
                    const on = sel?.row === r && sel.col === ci;
                    return (
                      <td
                        key={c.id}
                        data-selected={on || undefined}
                        className={`truncate border border-line p-0 ${on ? 'bg-acc/15 outline-2 -outline-offset-2 outline-acc' : ''} ${c.type === 'number' ? 'text-right font-mono' : ''}`}
                      >
                        <button
                          type="button"
                          tabIndex={on || (!sel && r === 0 && ci === 0) ? 0 : -1}
                          onClick={() => select(r, ci)}
                          onFocus={() => !on && select(r, ci)}
                          className="block h-full w-full cursor-cell truncate border-0 bg-transparent px-2 text-inherit"
                        >
                          <span className="sr-only">{c.header}: </span>
                          {cellContent(c, row)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {win.padBottom > 0 && <tr aria-hidden style={{ height: win.padBottom }} />}
          </tbody>
        </table>
      </div>
    </section>
  );
}
