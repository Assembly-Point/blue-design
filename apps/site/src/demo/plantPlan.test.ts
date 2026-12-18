import { describe, expect, it } from 'vitest';
import { checkPh, DEFAULT_LAYOUT, planField } from './plantPlan';

describe('checkPh', () => {
  it('accepts a reading in the blueberry range, with a dot or a comma', () => {
    expect(checkPh('4.8')).toEqual({ ok: true, value: 4.8 });
    expect(checkPh(' 5,2 ')).toEqual({ ok: true, value: 5.2 });
    expect(checkPh('4')).toEqual({ ok: true, value: 4 });
    expect(checkPh('5.5')).toEqual({ ok: true, value: 5.5 });
  });

  it('refuses soil that is too alkaline and says so', () => {
    expect(checkPh('6.8')).toEqual({ ok: false, reason: 'alkaline', value: 6.8 });
  });

  it('refuses soil that is too acid', () => {
    expect(checkPh('3.2')).toEqual({ ok: false, reason: 'acid', value: 3.2 });
  });

  it('tells an empty field from text and from a number outside the pH scale', () => {
    expect(checkPh('')).toEqual({ ok: false, reason: 'empty' });
    expect(checkPh(undefined)).toEqual({ ok: false, reason: 'empty' });
    expect(checkPh('acide')).toEqual({ ok: false, reason: 'invalid' });
    expect(checkPh('15')).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('planField', () => {
  it('counts bushes from rows and spacing, and yield from the variety', () => {
    const plan = planField({ varietyId: 'duke', layout: DEFAULT_LAYOUT, irrigation: 'drip' });
    // 120 m rows at 1.2 m spacing: 100 bushes a row, 8 rows.
    expect(plan.bushes).toBe(800);
    expect(plan.yieldKg).toBe(800 * 4.5);
    expect(plan.hectares).toBe(0.29);
  });

  it('keeps less fruit when the field relies on rain alone', () => {
    const drip = planField({ varietyId: 'bluecrop', layout: DEFAULT_LAYOUT, irrigation: 'drip' });
    const rain = planField({ varietyId: 'bluecrop', layout: DEFAULT_LAYOUT, irrigation: 'rain' });
    expect(rain.yieldKg).toBeLessThan(drip.yieldKg);
    expect(rain.costCad).toBeLessThan(drip.costCad);
  });

  it('plans zero yield for a variety it does not know, rather than inventing one', () => {
    const plan = planField({ varietyId: 'nope', layout: DEFAULT_LAYOUT, irrigation: 'drip' });
    expect(plan.yieldKg).toBe(0);
    expect(plan.bushes).toBeGreaterThan(0);
  });
});
