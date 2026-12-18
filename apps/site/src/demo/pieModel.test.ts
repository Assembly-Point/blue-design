import { describe, expect, it } from 'vitest';
import { PIES } from '../farm/domain';
import {
  BAKE_LOG,
  CLASSIC_INGREDIENTS,
  failedBakes,
  ingredientsTotal,
  ORDERS,
  orderTotal,
  outstanding,
  pieRows,
  piesPerKg,
  pieTotals,
  rebakeJob,
  repriced,
} from './pieModel';

describe('pieRows', () => {
  it('computes the margin as price minus cost, in dollars and in percent of the price', () => {
    const classic = pieRows('en').find((r) => r.id === 'classic');
    expect(classic?.margin).toBe(15.2);
    expect(classic?.marginPct).toBe(69.1);
  });

  it('names pies in the language asked', () => {
    expect(pieRows('fr')[0]?.name).toBe('Tarte classique aux bleuets');
    expect(pieRows('en')[0]?.name).toBe('Classic blueberry pie');
  });
});

describe('repriced', () => {
  it('recomputes the margin when the price is edited and keeps the rest', () => {
    const classic = pieRows('en')[0];
    if (!classic) throw new Error('no pie');
    const next = repriced(classic, { price: 25 });
    expect(next.margin).toBe(18.2);
    expect(next.marginPct).toBe(72.8);
    expect(next.baked).toBe(classic.baked);
  });

  it('never divides by a zero price', () => {
    const classic = pieRows('en')[0];
    if (!classic) throw new Error('no pie');
    expect(repriced(classic, { price: 0 }).marginPct).toBe(0);
  });
});

describe('pieTotals', () => {
  it('adds revenue, cost and profit weighted by the pies baked', () => {
    const rows = pieRows('en').filter((r) => r.id === 'classic' || r.id === 'hand');
    const totals = pieTotals(rows);
    expect(totals.baked).toBe(612 + 940);
    expect(totals.revenue).toBe(612 * 22 + 940 * 5);
    expect(totals.profit).toBe(totals.revenue - totals.cost);
  });

  it('is all zero for no rows instead of dividing by zero', () => {
    expect(pieTotals([])).toEqual({
      baked: 0,
      berriesKg: 0,
      revenue: 0,
      cost: 0,
      profit: 0,
      rating: 0,
    });
  });
});

describe('ingredients', () => {
  it('add up to the cost of the classic pie', () => {
    const classic = PIES.find((p) => p.id === 'classic');
    expect(ingredientsTotal(CLASSIC_INGREDIENTS)).toBe(classic?.costCad);
  });
});

describe('piesPerKg', () => {
  it('turns grams of berries per pie into pies per kilogram', () => {
    expect(piesPerKg({ berriesG: 500 })).toBe(2);
    expect(piesPerKg({ berriesG: 650 })).toBe(1.54);
  });
});

describe('bake log', () => {
  it('lists failed bakes newest first and keeps batch 12 (the dog test) out of them', () => {
    const failed = failedBakes(BAKE_LOG);
    expect(failed.map((e) => e.batch)).toEqual([22, 19, 16, 11, 8, 4]);
    expect(failed.some((e) => e.batch === 12)).toBe(false);
  });
});

describe('orders', () => {
  it('prices an order from the pie shelf price', () => {
    expect(orderTotal({ pieId: 'classic', qty: 60 })).toBe(1320);
  });

  it('only counts pending orders as money still to collect', () => {
    const pending = ORDERS.filter((o) => o.status === 'pending');
    expect(outstanding(ORDERS)).toBe(pending.reduce((s, o) => s + orderTotal(o), 0));
    expect(outstanding(ORDERS)).toBeGreaterThan(0);
  });
});

describe('rebakeJob', () => {
  it('queues a failed batch by its number, in both languages, waiting for the oven', () => {
    const entry = failedBakes(BAKE_LOG)[0];
    if (!entry) throw new Error('no failed bake');
    const job = rebakeJob(entry);
    expect(job.status).toBe('waiting');
    expect(job.title.fr).toContain(`lot ${entry.batch}`);
    expect(job.title.en).toContain(`batch ${entry.batch}`);
  });
});
