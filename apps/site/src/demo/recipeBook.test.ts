import { describe, expect, it } from 'vitest';
import { PIES } from '../farm/domain';
import { bakeTimeLabel, pieMargin, STEPS } from './recipeBook';

describe('recipe book', () => {
  it('has three steps, in both languages, for every pie in the farm', () => {
    for (const pie of PIES) {
      const steps = STEPS[pie.id];
      expect(steps, pie.id).toHaveLength(3);
      for (const s of steps ?? []) {
        expect(s.fr.length).toBeGreaterThan(5);
        expect(s.en.length).toBeGreaterThan(5);
      }
    }
  });

  it('works out the margin from cost and shelf price', () => {
    expect(pieMargin({ costCad: 6.8, priceCad: 22 })).toEqual({ cad: 15.2, percent: 69 });
    expect(pieMargin({ costCad: 1.6, priceCad: 5 })).toEqual({ cad: 3.4, percent: 68 });
  });

  it('never divides by a zero price', () => {
    expect(pieMargin({ costCad: 3, priceCad: 0 }).percent).toBe(0);
  });

  it('writes bake time in minutes under an hour and hours and minutes above', () => {
    expect(bakeTimeLabel(45)).toBe('45 min');
    expect(bakeTimeLabel(65)).toBe('1 h 05');
    expect(bakeTimeLabel(60)).toBe('1 h 00');
  });
});
