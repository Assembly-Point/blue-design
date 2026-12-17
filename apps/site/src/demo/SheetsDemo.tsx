import { type Column, SheetTable } from '@apds/data';
import { createI18n, defineMessages } from '@apds/i18n';
import { useState } from 'react';

// Sheets-like demo: the SheetTable from @apds/data (A1 grid, formula bar, = formulas).
// Edits stay in this page's memory only; reloading restores the sample data.

const messages = defineMessages(
  {
    title: 'Feuille de calcul',
    hint: 'Cliquez une cellule, tapez une valeur ou une formule commençant par =.',
    sample: 'Données d’exemple',
  },
  {
    title: 'Spreadsheet',
    hint: 'Click a cell, type a value or a formula starting with =.',
    sample: 'Sample data',
  },
);

const { useT } = createI18n(messages);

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

const COLUMNS: Column<Line>[] = [
  { id: 'item', header: 'Article', accessor: (r) => r.item, editable: true, width: 220 },
  { id: 'qty', header: 'Qté', accessor: (r) => r.qty, editable: true, width: 80 },
  { id: 'price', header: 'Prix', accessor: (r) => r.price, editable: true, width: 100 },
  { id: 'amount', header: 'Montant', accessor: (r) => r.amount, editable: true, width: 120 },
];

export function SheetsDemo() {
  const t = useT();
  const [rows, setRows] = useState<Line[]>(SEED);

  const onEdit = (row: Line, columnId: string, value: string) =>
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, [columnId as keyof Line]: value } : r)),
    );

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('title')}</h1>
        <span className="text-xs opacity-60">{t('sample')}</span>
      </header>
      <p className="text-sm opacity-70">{t('hint')}</p>
      <SheetTable
        id="sheets-demo"
        rows={rows}
        columns={COLUMNS}
        rowId={(r) => r.id}
        onEdit={onEdit}
        urlSync={false}
        height={320}
      />
    </section>
  );
}
