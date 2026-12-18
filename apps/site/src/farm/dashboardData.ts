/**
 * dashboardData.ts: the numbers behind the farm dashboard, computed from domain.ts and never typed twice.
 *
 * Where it lives: apps/site/src/farm, read by Dashboard.tsx and its widgets (and by tests).
 * Problem: the dashboard must feel like a real farm: the kilos picked, the pies baked and the harvest ETA
 * have to agree with the fields, varieties, tasks and pies the other pages show.
 * What it does: pure functions only. Yield per field (bushes times the variety's kg per bush), what has been
 * picked so far, the 14-day picking and soil series, the harvest ETA, frost risk, the next open tasks.
 * Gotcha: "today" is a fixed date (TODAY) so screenshots and tests never change. Soil and weather values are
 * deterministic samples built with series(), not readings.
 */
import {
  BUYERS,
  type Buyer,
  type FarmTask,
  FIELDS,
  type Field,
  PIES,
  type Stage,
  series,
  TASKS,
  VARIETIES,
} from './domain';

/** The day the demo is frozen on, in UTC noon so every time zone shows the same date. */
export const TODAY_MS = Date.UTC(2026, 6, 24, 12);
export const DAY_MS = 86_400_000;
/** Wholesale price of one kilo of berries, in Canadian dollars. */
export const PRICE_PER_KG_CAD = 5.5;
/** Share of the picked berries already sold (the rest is in the cold room or in pies). */
export const SOLD_SHARE = 0.85;
/** Wild lowbush fields have no counted bushes: a rough yield per hectare is used instead. */
const WILD_KG_PER_HECTARE = 900;
/** Where the frost alarm is armed, in degrees Celsius. */
export const FROST_ALARM_C = 2;
export const HISTORY_DAYS = 14;

export const varietyOf = (f: Field) => VARIETIES.find((v) => v.id === f.variety);

/** Season forecast of one field in kilos: bushes times kg per bush. */
export function forecastKg(f: Field): number {
  const v = varietyOf(f);
  if (f.bushes > 0 && v) return Math.round(f.bushes * v.yieldKg);
  return Math.round(f.hectares * WILD_KG_PER_HECTARE);
}

/** Share of each field already picked on TODAY. Fields not yet harvesting are at zero. */
const PICKED_SHARE: Record<string, number> = { f1: 0.55, f2: 0.8 };

export function pickedKg(f: Field): number {
  return Math.round(forecastKg(f) * (PICKED_SHARE[f.id] ?? 0));
}

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Kilos picked per day over the last 14 days, rising as more rows ripen. */
export function dailyPicks(): number[] {
  return series(21, HISTORY_DAYS, 1500, 380).map((v, i) => Math.max(0, Math.round(v + i * 30)));
}

export interface Kpis {
  kgToday: number;
  kgSeason: number;
  /** Percent change of today against the average of the 7 days before. */
  kgDelta: number;
  pies: number;
  piesDelta: number;
  revenueCad: number;
  revenueDelta: number;
  openTasks: number;
  doing: number;
  review: number;
  picksTrend: number[];
  piesTrend: number[];
  revenueTrend: number[];
}

/** Percent change of the last value against the mean of the 7 before it. 0 when there is no base. */
export function deltaVsWeek(values: readonly number[]): number {
  const last = values[values.length - 1] ?? 0;
  const prev = values.slice(-8, -1);
  const base = prev.length ? sum(prev) / prev.length : 0;
  return base > 0 ? ((last - base) / base) * 100 : 0;
}

export function kpis(): Kpis {
  const picksTrend = dailyPicks();
  const kgToday = picksTrend[picksTrend.length - 1] ?? 0;
  const kgSeason = sum(FIELDS.map(pickedKg));
  const pies = sum(PIES.map((p) => p.baked));
  const piesTrend = series(33, HISTORY_DAYS, 85, 30).map((v, i) => Math.round(v + i * 2));
  const pieRevenue = sum(PIES.map((p) => p.baked * p.priceCad));
  const revenueCad = Math.round(pieRevenue + kgSeason * SOLD_SHARE * PRICE_PER_KG_CAD);
  const revenueTrend = picksTrend.map((kg, i) =>
    Math.round(kg * SOLD_SHARE * PRICE_PER_KG_CAD + (piesTrend[i] ?? 0) * 18),
  );
  const open = TASKS.filter((t) => t.stage !== 'done');
  return {
    kgToday,
    kgSeason,
    kgDelta: deltaVsWeek(picksTrend),
    pies,
    piesDelta: deltaVsWeek(piesTrend),
    revenueCad,
    revenueDelta: deltaVsWeek(revenueTrend),
    openTasks: open.length,
    doing: open.filter((t) => t.stage === 'doing').length,
    review: open.filter((t) => t.stage === 'review').length,
    picksTrend,
    piesTrend,
    revenueTrend,
  };
}

export interface HarvestProgress {
  pickedKg: number;
  forecastKg: number;
  pct: number;
  ratePerDay: number;
  etaDays: number;
  etaMs: number;
}

/** How far the season harvest is and when it ends at the last week's picking rate. */
export function harvestProgress(): HarvestProgress {
  const forecast = sum(FIELDS.map(forecastKg));
  const picked = sum(FIELDS.map(pickedKg));
  const week = dailyPicks().slice(-7);
  const rate = Math.max(1, Math.round(sum(week) / week.length));
  const etaDays = Math.ceil(Math.max(0, forecast - picked) / rate);
  return {
    pickedKg: picked,
    forecastKg: forecast,
    pct: forecast > 0 ? Math.round((picked / forecast) * 100) : 0,
    ratePerDay: rate,
    etaDays,
    etaMs: TODAY_MS + etaDays * DAY_MS,
  };
}

/** Timestamp of the day `back` days before TODAY (0 is today). */
export const dayAt = (back: number) => TODAY_MS - back * DAY_MS;

export interface SoilSeries {
  field: Field;
  ph: number[];
  moisture: number[];
}

/** Soil pH and moisture of the five managed fields, 14 days, around each field's own soil pH. */
export function soilSeries(): SoilSeries[] {
  return FIELDS.filter((f) => f.bushes > 0).map((field, i) => ({
    field,
    ph: series(100 + i, HISTORY_DAYS, field.soilPh, 0.14).map((v) => Math.round(v * 100) / 100),
    moisture: series(200 + i, HISTORY_DAYS, 31 + i * 1.5, 7).map((v) => Math.round(v * 10) / 10),
  }));
}

export type FrostRisk = 'low' | 'watch' | 'high';

/** Frost risk of a night: at or below zero is high, up to 3 degrees is worth watching. */
export function frostRisk(lowC: number): FrostRisk {
  if (lowC <= 0) return 'high';
  if (lowC <= 3) return 'watch';
  return 'low';
}

export interface WeatherDay {
  /** Days from TODAY. */
  ahead: number;
  hiC: number;
  loC: number;
  rainMm: number;
  windKmh: number;
}

/** Five-day outlook, fixed so the page never changes between visits. */
export const OUTLOOK: WeatherDay[] = [
  { ahead: 0, hiC: 24, loC: 11, rainMm: 0, windKmh: 12 },
  { ahead: 1, hiC: 22, loC: 9, rainMm: 4, windKmh: 18 },
  { ahead: 2, hiC: 19, loC: 6, rainMm: 12, windKmh: 26 },
  { ahead: 3, hiC: 17, loC: 3, rainMm: 2, windKmh: 14 },
  { ahead: 4, hiC: 21, loC: 8, rainMm: 0, windKmh: 10 },
];

/** The coldest night of the outlook and its risk. */
export function coldestNight(days: readonly WeatherDay[] = OUTLOOK): {
  day: WeatherDay;
  risk: FrostRisk;
} {
  const first = days[0] ?? { ahead: 0, hiC: 20, loC: 10, rainMm: 0, windKmh: 0 };
  const day = days.reduce((m, d) => (d.loC < m.loC ? d : m), first);
  return { day, risk: frostRisk(day.loC) };
}

/** Temperature every 3 hours for today, a smooth day curve between the low and the high. */
export function hourlyToday(): number[] {
  const today = OUTLOOK[0] ?? { hiC: 22, loC: 10 };
  return Array.from({ length: 9 }, (_, i) => {
    const h = i * 3;
    const warm = (Math.sin(((h - 9) / 24) * 2 * Math.PI) + 1) / 2;
    return Math.round((today.loC + (today.hiC - today.loC) * warm) * 10) / 10;
  });
}

const STAGE_RANK: Record<Stage, number> = { doing: 0, review: 1, todo: 2, backlog: 3, done: 4 };

/** Open tasks, most urgent first: in progress, then review, then to do, then backlog; earliest start first. */
export function nextTasks(limit = 6, tasks: readonly FarmTask[] = TASKS): FarmTask[] {
  return tasks
    .filter((t) => t.stage !== 'done')
    .sort((a, b) => STAGE_RANK[a.stage] - STAGE_RANK[b.stage] || a.start.localeCompare(b.start))
    .slice(0, limit);
}

/** Buyers from the biggest weekly order down. */
export const buyersByVolume = (): Buyer[] => [...BUYERS].sort((a, b) => b.kgPerWeek - a.kgPerWeek);
