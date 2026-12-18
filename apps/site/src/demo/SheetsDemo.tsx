/**
 * SheetsDemo.tsx: the harvest sheet, a spreadsheet with formulas on the farm's own numbers.
 *
 * Where it lives: apps/site/src/demo, route /demo/sheets.
 * Problem: SheetTable must show formulas that keep working. What it does: kilograms and prices are inputs,
 * revenue and pies are formulas such as =B1*C1 that recompute when an input changes, and the last row totals
 * them. Click a cell to see its formula in the bar. Edits stay in this page's memory; reloading restores them.
 */
import { type Column, SheetTable } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { useMemo, useState } from 'react';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import {
  cellNumber,
  harvestRows,
  SHEET_COLUMNS,
  type SheetColumn,
  type SheetRow,
} from './harvestSheet';
import { decimal, money, whole } from './pieFormat';

export function SheetsDemo() {
  const t = useDemosT();
  const { locale } = useLocale();
  const lang = locale === 'en' ? 'en' : 'fr';
  const [rows, setRows] = useState<SheetRow[]>(harvestRows);

  const columns = useMemo<Column<SheetRow>[]>(() => {
    const value = (r: SheetRow, col: SheetColumn) => cellNumber(rows, rows.indexOf(r), col);
    const num = (
      id: SheetColumn,
      header: string,
      width: number,
      show: (n: number) => string,
      editable = true,
    ): Column<SheetRow> => ({
      id,
      header,
      width,
      type: 'number',
      editable,
      sortable: false,
      // The accessor is the raw cell (a number or a formula) so the formula bar shows what was typed.
      accessor: (r) => r[id],
      render: (r) => (r[id] === '' ? '' : show(value(r, id))),
    });
    return [
      {
        id: 'field',
        header: t('Demo.Sheets.Column.Field.Label'),
        accessor: (r) => (r.id === 'total' ? t('Demo.Sheets.Total.Label') : r.field),
        editable: false,
        sortable: false,
        width: 190,
      },
      num('kg', t('Demo.Sheets.Column.Kg.Label'), 110, (n) => whole(n, lang)),
      num('price', t('Demo.Sheets.Column.Price.Label'), 110, (n) => money(n, lang)),
      num('revenue', t('Demo.Sheets.Column.Revenue.Label'), 130, (n) => money(n, lang)),
      num('pieKg', t('Demo.Sheets.Column.PieKg.Label'), 120, (n) => whole(n, lang)),
      num('perKg', t('Demo.Sheets.Column.PiesPerKg.Label'), 120, (n) => decimal(n, lang, 2)),
      num('pies', t('Demo.Sheets.Column.Pies.Label'), 120, (n) => whole(Math.round(n), lang)),
    ];
  }, [rows, t, lang]);

  const onEdit = (row: SheetRow, columnId: string, value: string) => {
    if (!(SHEET_COLUMNS as readonly string[]).includes(columnId) || columnId === 'field') return;
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [columnId]: value } : r)));
  };

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Demo.Sheets.Title')}</h1>
        <span className="text-xs text-mute">{t('Demo.Sheets.Sample.Label')}</span>
      </header>
      <Ds name="SheetTable">
        <SheetTable
          id="bleuet-harvest"
          rows={rows}
          columns={columns}
          rowId={(r) => r.id}
          onEdit={onEdit}
          urlSync={false}
          height={360}
        />
      </Ds>
    </section>
  );
}
