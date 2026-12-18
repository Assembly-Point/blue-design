import { describe, expect, it } from 'vitest';
import { cad, fieldKg, num, SEASON, topFields } from './blog-stats';
import { FIELDS, PIES } from './farm/domain';

describe('SEASON', () => {
  it('adds up the farm data it quotes', () => {
    expect(SEASON.bushes).toBe(FIELDS.reduce((a, f) => a + f.bushes, 0));
    expect(SEASON.piesBaked).toBe(PIES.reduce((a, p) => a + p.baked, 0));
    expect(SEASON.estimatedKg).toBe(FIELDS.reduce((a, f) => a + fieldKg(f.id), 0));
  });

  it('counts only planted fields (the wild patch has no bushes)', () => {
    expect(SEASON.fieldCount).toBe(FIELDS.filter((f) => f.bushes > 0).length);
    expect(fieldKg('f6')).toBe(0);
  });

  it('makes a profit on pies, since the blog says so', () => {
    expect(SEASON.pieRevenueCad).toBeGreaterThan(SEASON.pieCostCad);
  });
});

describe('topFields', () => {
  it('lists the heaviest fields first', () => {
    const top = topFields(3);
    expect(top).toHaveLength(3);
    expect(top[0]?.kg ?? 0).toBeGreaterThanOrEqual(top[1]?.kg ?? 0);
    expect(top[1]?.kg ?? 0).toBeGreaterThanOrEqual(top[2]?.kg ?? 0);
  });
});

describe('number formats', () => {
  it('writes dollars the way each language does', () => {
    expect(cad(1500, 'en')).toBe('$1,500');
    expect(cad(1500, 'fr').endsWith(' $')).toBe(true);
    expect(num(1500, 'en')).toBe('1,500');
  });
});
