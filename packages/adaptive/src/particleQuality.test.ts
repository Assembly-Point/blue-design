import { describe, expect, it } from 'vitest';
import { particleQualityFor } from './particleQuality';

describe('particleQualityFor', () => {
  it('lowers quality as the mode gets lighter', () => {
    expect(particleQualityFor('full')).toBe(1);
    expect(particleQualityFor('balanced')).toBe(0.7);
    expect(particleQualityFor('economy')).toBe(0.4);
  });
});
