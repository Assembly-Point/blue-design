/**
 * PieLog.tsx: the bake log and the market orders, two more DataTable ledgers (blueberry farm sample data).
 *
 * Where it lives: apps/site/src/demo, composed by PieTables. The log groups by result, oven or pie; the order
 * quantities are editable and the totals and "still to collect" follow.
 */
import { type Column, DataTable } from '@blue-design/data';
import { Badge, type BadgeTone } from '@blue-design/ui';
import { useMemo, useState } from 'react';
import { BUYERS, type Lang } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { FarmSection } from './FarmSection';
import { money, parseAmount } from './pieFormat';
import {
  BAKE_LOG,
  type BakeEntry,
  type BakeResult,
  ORDERS,
  type Order,
  type OrderStatus,
  orderTotal,
  outstanding,
  pieName,
} from './pieModel';

const RESULT_TONE: Record<BakeResult, BadgeTone> = {
  ok: 'ok',
  soggy: 'warn',
  boil: 'warn',
  burnt: 'bad',
};
const RESULT_KEY = {
  ok: 'Demo.Data.Result.Ok',
  soggy: 'Demo.Data.Result.Soggy',
  boil: 'Demo.Data.Result.Boil',
  burnt: 'Demo.Data.Result.Burnt',
} as const;
const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: 'warn',
  paid: 'accent',
  delivered: 'ok',
};
const STATUS_KEY = {
  pending: 'Demo.Data.Orders.Status.Pending',
  paid: 'Demo.Data.Orders.Status.Paid',
  delivered: 'Demo.Data.Orders.Status.Delivered',
} as const;

export function BakeLogTable({ lang }: { lang: Lang }) {
  const t = useDemosT();
  // Newest batch first, like a real log.
  const rows = useMemo(() => [...BAKE_LOG].reverse(), []);
  const columns = useMemo<Column<BakeEntry>[]>(
    () => [
      {
        id: 'batch',
        header: t('Demo.Data.BakeLog.Col.Batch'),
        accessor: (r) => r.batch,
        type: 'number',
        width: 70,
      },
      { id: 'date', header: t('Demo.Data.BakeLog.Col.Date'), accessor: (r) => r.date, width: 110 },
      {
        id: 'pie',
        header: t('Demo.Data.BakeLog.Col.Pie'),
        accessor: (r) => pieName(r.pieId, lang),
        width: 220,
      },
      {
        id: 'count',
        header: t('Demo.Data.BakeLog.Col.Count'),
        accessor: (r) => r.count,
        type: 'number',
        width: 90,
      },
      {
        id: 'oven',
        header: t('Demo.Data.BakeLog.Col.Oven'),
        accessor: (r) => r.oven,
        width: 80,
      },
      {
        id: 'baker',
        header: t('Demo.Data.BakeLog.Col.Baker'),
        accessor: (r) => r.baker,
        width: 120,
      },
      {
        id: 'result',
        header: t('Demo.Data.BakeLog.Col.Result'),
        accessor: (r) => t(RESULT_KEY[r.result]),
        render: (r) => (
          <Badge tone={RESULT_TONE[r.result]} variant="subtle">
            {t(RESULT_KEY[r.result])}
          </Badge>
        ),
        width: 160,
      },
    ],
    [t, lang],
  );
  const groups = useMemo(
    () => [
      {
        id: 'result',
        label: t('Demo.Data.BakeLog.Group.Result'),
        key: (r: BakeEntry) => t(RESULT_KEY[r.result]),
      },
      {
        id: 'oven',
        label: t('Demo.Data.BakeLog.Group.Oven'),
        key: (r: BakeEntry) => t('Demo.Data.BakeLog.Oven.Name', { oven: r.oven }),
      },
      {
        id: 'pie',
        label: t('Demo.Data.BakeLog.Group.Pie'),
        key: (r: BakeEntry) => pieName(r.pieId, lang),
      },
    ],
    [t, lang],
  );
  return (
    <FarmSection id="bake-log" title={t('Demo.Data.BakeLog.Title')}>
      <Ds name="DataTable">
        <DataTable
          id="bleuet-bakelog"
          rows={rows}
          columns={columns}
          rowId={(r) => r.id}
          groupModes={groups}
          urlSync={false}
          height={320}
        />
      </Ds>
    </FarmSection>
  );
}

export function OrdersTable({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const columns = useMemo<Column<Order>[]>(
    () => [
      { id: 'id', header: t('Demo.Data.Orders.Col.Id'), accessor: (r) => r.id, width: 100 },
      {
        id: 'buyer',
        header: t('Demo.Data.Orders.Col.Buyer'),
        accessor: (r) => BUYERS.find((b) => b.id === r.buyerId)?.name ?? r.buyerId,
        width: 200,
      },
      {
        id: 'pie',
        header: t('Demo.Data.Orders.Col.Pie'),
        accessor: (r) => pieName(r.pieId, lang),
        width: 220,
      },
      {
        id: 'qty',
        header: t('Demo.Data.Orders.Col.Qty'),
        accessor: (r) => r.qty,
        editable: true,
        type: 'number',
        width: 100,
      },
      { id: 'date', header: t('Demo.Data.Orders.Col.Date'), accessor: (r) => r.date, width: 110 },
      {
        id: 'total',
        header: t('Demo.Data.Orders.Col.Total'),
        accessor: (r) => orderTotal(r),
        render: (r) => money(orderTotal(r), lang),
        type: 'number',
        width: 110,
      },
      {
        id: 'status',
        header: t('Demo.Data.Orders.Col.Status'),
        accessor: (r) => t(STATUS_KEY[r.status]),
        render: (r) => (
          <Badge tone={STATUS_TONE[r.status]} variant="subtle">
            {t(STATUS_KEY[r.status])}
          </Badge>
        ),
        width: 140,
      },
    ],
    [t, lang],
  );
  const onEdit = (row: Order, columnId: string, value: string) => {
    const n = parseAmount(value);
    if (n === null || columnId !== 'qty') return;
    setOrders((prev) => prev.map((o) => (o.id === row.id ? { ...o, qty: Math.round(n) } : o)));
  };
  return (
    <FarmSection id="orders" title={t('Demo.Data.Orders.Title')}>
      <Ds name="DataTable">
        <DataTable
          id="bleuet-orders"
          rows={orders}
          columns={columns}
          rowId={(r) => r.id}
          onEdit={onEdit}
          urlSync={false}
          height={300}
        />
      </Ds>
      <p className="m-0 flex flex-wrap items-baseline gap-2 text-sm text-fg">
        <span className="text-mute">{t('Demo.Data.Orders.Outstanding.Label')}</span>
        <strong>{money(outstanding(orders), lang)}</strong>
      </p>
    </FarmSection>
  );
}
