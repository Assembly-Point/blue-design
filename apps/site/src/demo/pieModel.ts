/**
 * pieModel.ts: the numbers behind the pie tables of Ferme Bleuet (recipes, ingredients, bake log, orders).
 *
 * Where it lives: apps/site/src/demo, read by PieTables, PieKitchen and the sheet demo.
 * Problem: the tables must tell one story. The margin on the recipe table, the cost of the ingredients, the
 * failed bakes in the triage list and the orders must agree with PIES in farm/domain.ts.
 * What it does: pure functions (no React) that turn PIES, BUYERS and CREW into rows, totals and queues.
 * Gotcha: this is demo data, deterministic on purpose (no Math.random), so screenshots and tests never change.
 */
import { BUYERS, CREW, L, type Lang, PIES, type PieRecipe, type Text } from '../farm/domain';

const T = (fr: string, en: string): Text => ({ fr, en });

const cents = (n: number) => Math.round(n * 100) / 100;

/** Season "today" of the fiction: the same date the farm board and the calendar open on. */
export const BAKE_TODAY = '2026-07-24';

export interface PieRow {
  id: string;
  name: string;
  berriesG: number;
  minutes: number;
  tempC: number;
  cost: number;
  price: number;
  /** Price minus cost, in dollars. */
  margin: number;
  /** Margin as a share of the price, 0 to 100. */
  marginPct: number;
  baked: number;
  rating: number;
}

export const pieMargin = (p: Pick<PieRecipe, 'costCad' | 'priceCad'>): number =>
  cents(p.priceCad - p.costCad);

export function pieRows(lang: Lang): PieRow[] {
  return PIES.map((p) => {
    const margin = pieMargin(p);
    return {
      id: p.id,
      name: L(p.name, lang),
      berriesG: p.berriesG,
      minutes: p.minutes,
      tempC: p.tempC,
      cost: p.costCad,
      price: p.priceCad,
      margin,
      marginPct: Math.round((margin / p.priceCad) * 1000) / 10,
      baked: p.baked,
      rating: p.rating,
    };
  });
}

/** A row after the user edited its cost or price: margin and margin percent follow. */
export function repriced(row: PieRow, edit: { cost?: number; price?: number }): PieRow {
  const cost = edit.cost ?? row.cost;
  const price = edit.price ?? row.price;
  const margin = cents(price - cost);
  return {
    ...row,
    cost,
    price,
    margin,
    marginPct: price > 0 ? Math.round((margin / price) * 1000) / 10 : 0,
  };
}

export interface PieTotals {
  baked: number;
  berriesKg: number;
  revenue: number;
  cost: number;
  profit: number;
  /** Average rating, weighted by how many pies of each recipe were baked. */
  rating: number;
}

/** Season totals over the rows given (so a search on the table can recompute them). */
export function pieTotals(rows: readonly PieRow[]): PieTotals {
  let baked = 0;
  let berriesG = 0;
  let revenue = 0;
  let cost = 0;
  let stars = 0;
  for (const r of rows) {
    baked += r.baked;
    berriesG += r.baked * r.berriesG;
    revenue += r.baked * r.price;
    cost += r.baked * r.cost;
    stars += r.baked * r.rating;
  }
  return {
    baked,
    berriesKg: Math.round(berriesG / 100) / 10,
    revenue: cents(revenue),
    cost: cents(cost),
    profit: cents(revenue - cost),
    rating: baked ? Math.round((stars / baked) * 100) / 100 : 0,
  };
}

/** Pies one kilogram of berries makes, for the harvest sheet. */
export const piesPerKg = (p: Pick<PieRecipe, 'berriesG'>): number =>
  Math.round((1000 / p.berriesG) * 100) / 100;

export interface Ingredient {
  id: string;
  name: Text;
  /** Quantity in grams, or in pieces when `unit` is "pc". */
  qty: number;
  unit: 'g' | 'pc';
  /** Dollars per kilogram, or per piece when `unit` is "pc". */
  unitCost: number;
  /** Where it comes from: the farm itself or a supplier. */
  source: Text;
}

/** One classic pie. The lines add up to the cost of the classic recipe in PIES. */
export const CLASSIC_INGREDIENTS: Ingredient[] = [
  {
    id: 'berries',
    name: T('Bleuets de la ferme', 'Farm blueberries'),
    qty: 650,
    unit: 'g',
    unitCost: 4,
    source: T('Champ du Ruisseau', 'Champ du Ruisseau'),
  },
  {
    id: 'butter',
    name: T('Beurre', 'Butter'),
    qty: 180,
    unit: 'g',
    unitCost: 14,
    source: T('Laiterie du Lac', 'Laiterie du Lac'),
  },
  {
    id: 'flour',
    name: T('Farine', 'Flour'),
    qty: 300,
    unit: 'g',
    unitCost: 1.8,
    source: T('Moulin de Roberval', 'Moulin de Roberval'),
  },
  {
    id: 'sugar',
    name: T('Sucre', 'Sugar'),
    qty: 120,
    unit: 'g',
    unitCost: 2,
    source: T('Épicerie en gros', 'Wholesaler'),
  },
  {
    id: 'lemon',
    name: T('Jus de citron', 'Lemon juice'),
    qty: 35,
    unit: 'g',
    unitCost: 10,
    source: T('Épicerie en gros', 'Wholesaler'),
  },
  {
    id: 'cinnamon',
    name: T('Cannelle', 'Cinnamon'),
    qty: 4,
    unit: 'g',
    unitCost: 25,
    source: T('Épicerie en gros', 'Wholesaler'),
  },
  {
    id: 'box',
    name: T('Boîte et étiquette', 'Box and label'),
    qty: 1,
    unit: 'pc',
    unitCost: 0.45,
    source: T('Imprimerie Boréale', 'Imprimerie Boréale'),
  },
];

export const ingredientCost = (i: Pick<Ingredient, 'qty' | 'unit' | 'unitCost'>): number =>
  cents(i.unit === 'g' ? (i.qty / 1000) * i.unitCost : i.qty * i.unitCost);

export const ingredientsTotal = (list: readonly Ingredient[]): number =>
  cents(list.reduce((sum, i) => sum + ingredientCost(i), 0));

export type BakeResult = 'ok' | 'soggy' | 'boil' | 'burnt';

export interface BakeEntry {
  id: string;
  batch: number;
  date: string;
  pieId: string;
  count: number;
  oven: 'A' | 'B';
  baker: string;
  result: BakeResult;
}

const addDays = (iso: string, n: number): string => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Batch index (0-based) to failure. Batch 12 (index 11) is fine: Biscuit approved it. */
const FAILS: Record<number, BakeResult> = {
  3: 'soggy',
  7: 'burnt',
  10: 'boil',
  15: 'soggy',
  18: 'burnt',
  21: 'boil',
};

/** Twenty-four batches over eleven days, oldest first. */
export const BAKE_LOG: BakeEntry[] = Array.from({ length: 24 }, (_, i) => {
  const pie = PIES[(i * 5 + 1) % PIES.length] as PieRecipe;
  const bakers = CREW.filter((c) => c !== 'Biscuit');
  return {
    id: `batch-${i + 1}`,
    batch: i + 1,
    date: addDays('2026-07-14', Math.floor((i * 10) / 24)),
    pieId: pie.id,
    count: pie.id === 'hand' ? 48 : 12 + ((i * 7) % 13),
    oven: i % 2 === 0 ? 'A' : 'B',
    baker: bakers[(i * 3) % bakers.length] as string,
    result: FAILS[i] ?? 'ok',
  };
});

export const pieName = (id: string, lang: Lang): string => {
  const p = PIES.find((x) => x.id === id);
  return p ? L(p.name, lang) : id;
};

/** Bakes that did not come out right, newest first: the triage list. */
export const failedBakes = (log: readonly BakeEntry[]): BakeEntry[] =>
  log.filter((e) => e.result !== 'ok').sort((a, b) => b.batch - a.batch);

export type OrderStatus = 'pending' | 'paid' | 'delivered';

export interface Order {
  id: string;
  buyerId: string;
  pieId: string;
  qty: number;
  date: string;
  status: OrderStatus;
}

export const ORDERS: Order[] = [
  { id: 'C-1042', buyerId: 'b2', pieId: 'classic', qty: 60, date: '2026-07-25', status: 'pending' },
  { id: 'C-1041', buyerId: 'b1', pieId: 'hand', qty: 240, date: '2026-07-24', status: 'paid' },
  { id: 'C-1040', buyerId: 'b3', pieId: 'maple', qty: 12, date: '2026-07-23', status: 'delivered' },
  { id: 'C-1039', buyerId: 'b2', pieId: 'lattice', qty: 40, date: '2026-07-22', status: 'paid' },
  { id: 'C-1038', buyerId: 'b4', pieId: 'hand', qty: 120, date: '2026-07-21', status: 'delivered' },
  { id: 'C-1037', buyerId: 'b3', pieId: 'lemon', qty: 10, date: '2026-07-20', status: 'delivered' },
  {
    id: 'C-1036',
    buyerId: 'b1',
    pieId: 'crumble',
    qty: 80,
    date: '2026-07-18',
    status: 'delivered',
  },
  {
    id: 'C-1035',
    buyerId: 'b2',
    pieId: 'classic',
    qty: 55,
    date: '2026-07-18',
    status: 'delivered',
  },
];

export const buyerName = (id: string): string => BUYERS.find((b) => b.id === id)?.name ?? id;

export const orderTotal = (o: Pick<Order, 'pieId' | 'qty'>): number => {
  const p = PIES.find((x) => x.id === o.pieId);
  return p ? cents(p.priceCad * o.qty) : 0;
};

/** Money still to collect: orders that are not paid yet. */
export const outstanding = (orders: readonly Order[]): number =>
  cents(orders.filter((o) => o.status === 'pending').reduce((s, o) => s + orderTotal(o), 0));

export type OvenStatus = 'waiting' | 'running' | 'done' | 'failed';

export interface OvenJob {
  id: string;
  title: Text;
  status: OvenStatus;
  progress?: number;
}

/** What is in the two ovens today. */
export const OVEN_QUEUE: OvenJob[] = [
  {
    id: 'o1',
    title: T('Four A : 24 tartes classiques', 'Oven A: 24 classic pies'),
    status: 'done',
  },
  {
    id: 'o2',
    title: T('Four B : 12 tartes à croisillons', 'Oven B: 12 lattice-top pies'),
    status: 'running',
    progress: 0.6,
  },
  {
    id: 'o3',
    title: T('Four A : 48 chaussons de poche', 'Oven A: 48 hand pies'),
    status: 'running',
    progress: 0.25,
  },
  {
    id: 'o4',
    title: T('Four B : 18 tartes bleuet et érable', 'Oven B: 18 blueberry maple pies'),
    status: 'waiting',
  },
  {
    id: 'o5',
    title: T(
      'Four A : 12 tartes crumble (lot 12, test de Biscuit)',
      'Oven A: 12 crumble pies (batch 12, Biscuit test)',
    ),
    status: 'waiting',
  },
];

/** A failed batch sent back to the oven: it joins the queue, last. */
export function rebakeJob(entry: BakeEntry): OvenJob {
  const fr = pieName(entry.pieId, 'fr');
  const en = pieName(entry.pieId, 'en');
  return {
    id: `re-${entry.batch}`,
    title: T(`Refaire le lot ${entry.batch} : ${fr}`, `Re-bake batch ${entry.batch}: ${en}`),
    status: 'waiting',
  };
}

/** The packing line for one batch, step by step. */
export const PACK_LINE: OvenJob[] = [
  { id: 'p1', title: T('Abaisser la pâte', 'Roll out the dough'), status: 'done' },
  { id: 'p2', title: T('Garnir 24 tartes', 'Fill 24 pies'), status: 'done' },
  { id: 'p3', title: T('Cuire à 205 °C', 'Bake at 205 °C'), status: 'running', progress: 0.7 },
  { id: 'p4', title: T('Refroidir sur la grille', 'Cool on the rack'), status: 'waiting' },
  { id: 'p5', title: T('Imprimer les étiquettes', 'Print the labels'), status: 'failed' },
  { id: 'p6', title: T('Emballer pour le marché', 'Pack for the market'), status: 'waiting' },
];
