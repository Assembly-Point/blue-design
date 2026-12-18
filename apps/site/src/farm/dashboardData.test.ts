import { describe, expect, it } from 'vitest';
import {
  buyersByVolume,
  coldestNight,
  dailyPicks,
  deltaVsWeek,
  forecastKg,
  frostRisk,
  harvestProgress,
  hourlyToday,
  kpis,
  nextTasks,
  OUTLOOK,
  pickedKg,
  soilSeries,
  TODAY_MS,
} from './dashboardData';
import { FIELDS, TASKS } from './domain';

describe('yield', () => {
  it('forecasts bushes times kg per bush, and a wild field from its hectares', () => {
    const bluecrop = FIELDS.find((f) => f.id === 'f1');
    const wild = FIELDS.find((f) => f.id === 'f6');
    expect(bluecrop && forecastKg(bluecrop)).toBe(4800 * 6);
    expect(wild && forecastKg(wild)).toBeGreaterThan(0);
  });

  it('never picks more than the forecast', () => {
    for (const f of FIELDS) expect(pickedKg(f)).toBeLessThanOrEqual(forecastKg(f));
  });
});

describe('harvest progress', () => {
  it('ends after today, at the rate of the last week', () => {
    const h = harvestProgress();
    expect(h.pickedKg).toBeLessThan(h.forecastKg);
    expect(h.etaMs).toBeGreaterThan(TODAY_MS);
    expect(h.etaDays * h.ratePerDay).toBeGreaterThanOrEqual(h.forecastKg - h.pickedKg);
    expect(h.pct).toBeGreaterThan(0);
    expect(h.pct).toBeLessThan(100);
  });
});

describe('kpis', () => {
  it('counts only the tasks that are not done', () => {
    expect(kpis().openTasks).toBe(TASKS.filter((t) => t.stage !== 'done').length);
  });

  it('keeps the season total above a single day and the series the same length', () => {
    const k = kpis();
    expect(k.kgSeason).toBeGreaterThan(k.kgToday);
    expect(k.picksTrend).toEqual(dailyPicks());
    expect(k.piesTrend).toHaveLength(k.picksTrend.length);
  });

  it('is the same on every call', () => {
    expect(kpis()).toEqual(kpis());
  });
});

describe('deltaVsWeek', () => {
  it('compares the last value to the mean of the seven before', () => {
    expect(deltaVsWeek([10, 10, 10, 10, 10, 10, 10, 15])).toBeCloseTo(50);
  });
  it('is zero without a base', () => {
    expect(deltaVsWeek([5])).toBe(0);
    expect(deltaVsWeek([])).toBe(0);
  });
});

describe('frost', () => {
  it('rates a night by its low', () => {
    expect(frostRisk(-1)).toBe('high');
    expect(frostRisk(0)).toBe('high');
    expect(frostRisk(3)).toBe('watch');
    expect(frostRisk(4)).toBe('low');
  });

  it('finds the coldest night of the outlook', () => {
    const { day, risk } = coldestNight();
    expect(day.loC).toBe(Math.min(...OUTLOOK.map((d) => d.loC)));
    expect(risk).toBe(frostRisk(day.loC));
  });

  it('draws a day curve between the low and the high', () => {
    const t = hourlyToday();
    const today = OUTLOOK[0];
    expect(Math.min(...t)).toBeGreaterThanOrEqual((today?.loC ?? 0) - 0.1);
    expect(Math.max(...t)).toBeLessThanOrEqual((today?.hiC ?? 0) + 0.1);
  });
});

describe('soil', () => {
  it('has one pH and one moisture series per managed field, 14 days each', () => {
    const s = soilSeries();
    expect(s.map((x) => x.field.id)).toEqual(['f1', 'f2', 'f3', 'f4', 'f5']);
    for (const x of s) {
      expect(x.ph).toHaveLength(14);
      expect(x.moisture).toHaveLength(14);
      for (const p of x.ph) expect(Math.abs(p - x.field.soilPh)).toBeLessThan(0.3);
    }
  });
});

describe('next tasks', () => {
  it('lists open tasks only, in progress first', () => {
    const list = nextTasks(20);
    expect(list.some((t) => t.stage === 'done')).toBe(false);
    expect(list[0]?.stage).toBe('doing');
    const ranks = ['doing', 'review', 'todo', 'backlog'];
    const order = list.map((t) => ranks.indexOf(t.stage));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('respects the limit and does not reorder the source list', () => {
    const before = TASKS.map((t) => t.id);
    expect(nextTasks(3)).toHaveLength(3);
    expect(TASKS.map((t) => t.id)).toEqual(before);
  });
});

describe('buyers', () => {
  it('goes from the biggest weekly order down', () => {
    const kg = buyersByVolume().map((b) => b.kgPerWeek);
    expect(kg).toEqual([...kg].sort((a, b) => b - a));
  });
});
