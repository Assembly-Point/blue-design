/**
 * PieTables.tsx: the pie ledgers (blueberry farm sample data), shown with the DataTable component.
 *
 * Where it lives: apps/site/src/demo, composed by DataDemo. Four tables tell one story: the recipes (with
 * margin and season totals), what a classic pie costs to make, the bake log and the market orders.
 * Problem: the design system must show DataTable doing real work, not lorem ipsum rows.
 * What it does: sort, search, group, column picker and inline edit come from DataTable itself. Prices and
 * quantities are editable, and margins, totals and "still to collect" follow the edits.
 */
import { type Column, DataTable, type TableView, ViewTabs } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { useMemo, useState } from 'react';
import { L, type Lang } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { FarmSection } from './FarmSection';
import { BakeLogTable, OrdersTable } from './PieLog';
import { decimal, money, parseAmount, whole } from './pieFormat';
import {
  CLASSIC_INGREDIENTS,
  type Ingredient,
  ingredientCost,
  ingredientsTotal,
  type PieRow,
  pieRows,
  pieTotals,
  repriced,
} from './pieModel';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-blue-design-sm border border-line bg-panel px-3 py-2">
      <dt className="text-xs text-mute">{label}</dt>
      <dd className="m-0 text-base font-semibold text-fg">{value}</dd>
    </div>
  );
}

function RecipeTable({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const [edits, setEdits] = useState<Record<string, { cost?: number; price?: number }>>({});
  const rows = useMemo(
    () => pieRows(lang).map((r) => repriced(r, edits[r.id] ?? {})),
    [lang, edits],
  );
  const totals = pieTotals(rows);
  const columns = useMemo<Column<PieRow>[]>(
    () => [
      { id: 'name', header: t('Demo.Data.Recipes.Col.Name'), accessor: (r) => r.name, width: 220 },
      {
        id: 'berries',
        header: t('Demo.Data.Recipes.Col.Berries'),
        accessor: (r) => r.berriesG,
        type: 'number',
        width: 110,
      },
      {
        id: 'minutes',
        header: t('Demo.Data.Recipes.Col.Minutes'),
        accessor: (r) => r.minutes,
        type: 'number',
        width: 120,
      },
      {
        id: 'temp',
        header: t('Demo.Data.Recipes.Col.Temp'),
        accessor: (r) => r.tempC,
        type: 'number',
        width: 100,
      },
      {
        id: 'cost',
        header: t('Demo.Data.Recipes.Col.Cost'),
        accessor: (r) => r.cost,
        render: (r) => money(r.cost, lang),
        editable: true,
        type: 'number',
        width: 100,
      },
      {
        id: 'price',
        header: t('Demo.Data.Recipes.Col.Price'),
        accessor: (r) => r.price,
        render: (r) => money(r.price, lang),
        editable: true,
        type: 'number',
        width: 100,
      },
      {
        id: 'margin',
        header: t('Demo.Data.Recipes.Col.Margin'),
        accessor: (r) => r.margin,
        render: (r) => money(r.margin, lang),
        type: 'number',
        width: 100,
      },
      {
        id: 'marginPct',
        header: t('Demo.Data.Recipes.Col.MarginPct'),
        accessor: (r) => r.marginPct,
        render: (r) => `${decimal(r.marginPct, lang)} %`,
        type: 'number',
        width: 110,
      },
      {
        id: 'baked',
        header: t('Demo.Data.Recipes.Col.Baked'),
        accessor: (r) => r.baked,
        render: (r) => whole(r.baked, lang),
        type: 'number',
        width: 150,
      },
      {
        id: 'rating',
        header: t('Demo.Data.Recipes.Col.Rating'),
        accessor: (r) => r.rating,
        render: (r) => decimal(r.rating, lang),
        type: 'number',
        width: 90,
      },
    ],
    [t, lang],
  );
  const views = useMemo<TableView<PieRow>[]>(
    () => [
      { id: 'all', label: t('Demo.Data.Views.All'), keep: () => true },
      { id: 'low-margin', label: t('Demo.Data.Views.LowMargin'), keep: (r) => r.marginPct < 70 },
    ],
    [t],
  );
  const onEdit = (row: PieRow, columnId: string, value: string) => {
    const n = parseAmount(value);
    if (n === null || (columnId !== 'cost' && columnId !== 'price')) return;
    setEdits((prev) => ({ ...prev, [row.id]: { ...prev[row.id], [columnId]: n } }));
  };
  return (
    <FarmSection id="recipes" title={t('Demo.Data.Recipes.Title')}>
      <ViewTabs views={views} rows={rows} label={t('Demo.Data.Views.Label')}>
        {(viewRows) => (
          <Ds name="DataTable">
            <DataTable
              id="bleuet-recipes"
              rows={viewRows}
              columns={columns}
              rowId={(r) => r.id}
              onEdit={onEdit}
              urlSync
              height={300}
            />
          </Ds>
        )}
      </ViewTabs>
      <dl
        aria-label={t('Demo.Data.Totals.Title')}
        className="m-0 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        <Stat label={t('Demo.Data.Totals.Baked.Label')} value={whole(totals.baked, lang)} />
        <Stat label={t('Demo.Data.Totals.Berries.Label')} value={decimal(totals.berriesKg, lang)} />
        <Stat label={t('Demo.Data.Totals.Revenue.Label')} value={money(totals.revenue, lang)} />
        <Stat label={t('Demo.Data.Totals.Cost.Label')} value={money(totals.cost, lang)} />
        <Stat label={t('Demo.Data.Totals.Profit.Label')} value={money(totals.profit, lang)} />
        <Stat label={t('Demo.Data.Totals.Rating.Label')} value={decimal(totals.rating, lang, 2)} />
      </dl>
    </FarmSection>
  );
}

function IngredientTable({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const columns = useMemo<Column<Ingredient>[]>(
    () => [
      {
        id: 'name',
        header: t('Demo.Data.Ingredients.Col.Name'),
        accessor: (r) => L(r.name, lang),
        width: 200,
      },
      {
        id: 'qty',
        header: t('Demo.Data.Ingredients.Col.Qty'),
        accessor: (r) => r.qty,
        render: (r) =>
          r.unit === 'g'
            ? `${whole(r.qty, lang)} g`
            : t('Demo.Data.Ingredients.Qty.Piece', { n: r.qty }),
        type: 'number',
        width: 110,
      },
      {
        id: 'unit',
        header: t('Demo.Data.Ingredients.Col.Unit'),
        accessor: (r) => r.unitCost,
        render: (r) =>
          t(r.unit === 'g' ? 'Demo.Data.Ingredients.Unit.Kg' : 'Demo.Data.Ingredients.Unit.Piece', {
            price: money(r.unitCost, lang),
          }),
        type: 'number',
        width: 140,
      },
      {
        id: 'cost',
        header: t('Demo.Data.Ingredients.Col.Cost'),
        accessor: (r) => ingredientCost(r),
        render: (r) => money(ingredientCost(r), lang),
        type: 'number',
        width: 100,
      },
      {
        id: 'source',
        header: t('Demo.Data.Ingredients.Col.Source'),
        accessor: (r) => L(r.source, lang),
        width: 180,
      },
    ],
    [t, lang],
  );
  return (
    <FarmSection id="ingredients" title={t('Demo.Data.Ingredients.Title')}>
      <Ds name="DataTable">
        <DataTable
          id="bleuet-ingredients"
          rows={CLASSIC_INGREDIENTS}
          columns={columns}
          rowId={(r) => r.id}
          urlSync={false}
          height={300}
        />
      </Ds>
      <p className="m-0 flex flex-wrap items-baseline gap-2 text-sm text-fg">
        <span className="text-mute">{t('Demo.Data.Ingredients.Total.Label')}</span>
        <strong>{money(ingredientsTotal(CLASSIC_INGREDIENTS), lang)}</strong>
      </p>
    </FarmSection>
  );
}

/** The four pie ledgers, one after the other. */
export function PieTables() {
  const { locale } = useLocale();
  const lang: Lang = locale === 'en' ? 'en' : 'fr';
  return (
    <>
      <RecipeTable lang={lang} />
      <IngredientTable lang={lang} />
      <BakeLogTable lang={lang} />
      <OrdersTable lang={lang} />
    </>
  );
}
