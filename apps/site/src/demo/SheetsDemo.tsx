import { type Column, SheetTable } from '@blue-design/data';
import { useMemo, useState } from 'react';
import { useDemosT } from './catalog.demos';

// Sheets-like demo: the SheetTable from @blue-design/data (A1 grid, formula bar, = formulas).
// Edits stay in this page's memory only; reloading restores the sample data.

interface Line {
  id: string;
  item: string;
  qty: string;
  price: string;
  amount: string;
}

const SEED: Line[] = [
  { id: 'l1', item: 'Licence Figma', qty: '3', price: '15', amount: '=B1*C1' },
  { id: 'l2', item: 'Hébergement Cloudflare', qty: '1', price: '5', amount: '=B2*C2' },
  { id: 'l3', item: 'Nom de domaine', qty: '2', price: '12', amount: '=B3*C3' },
];

export function SheetsDemo() {
  const t = useDemosT();
  const [rows, setRows] = useState<Line[]>(SEED);

  const columns = useMemo<Column<Line>[]>(
    () => [
      {
        id: 'item',
        header: t('Demo.Sheets.Column.Item.Label'),
        accessor: (r) => r.item,
        editable: true,
        width: 220,
      },
      {
        id: 'qty',
        header: t('Demo.Sheets.Column.Qty.Label'),
        accessor: (r) => r.qty,
        editable: true,
        width: 80,
      },
      {
        id: 'price',
        header: t('Demo.Sheets.Column.Price.Label'),
        accessor: (r) => r.price,
        editable: true,
        width: 100,
      },
      {
        id: 'amount',
        header: t('Demo.Sheets.Column.Amount.Label'),
        accessor: (r) => r.amount,
        editable: true,
        width: 120,
      },
    ],
    [t],
  );

  const onEdit = (row: Line, columnId: string, value: string) =>
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, [columnId as keyof Line]: value } : r)),
    );

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Demo.Sheets.Title')}</h1>
        <span className="text-xs opacity-60">{t('Demo.Sheets.Sample.Label')}</span>
      </header>
      <p className="text-sm opacity-70">{t('Demo.Sheets.Hint')}</p>
      <SheetTable
        id="sheets-demo"
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        onEdit={onEdit}
        urlSync={false}
        height={320}
      />
    </section>
  );
}
