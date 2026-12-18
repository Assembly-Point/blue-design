import { describe, expect, it } from 'vitest';
import { typeColor } from './nodeStyle';

describe('typeColor', () => {
  it('gives the same token for the same data type, every time', () => {
    expect(typeColor('files')).toBe(typeColor('files'));
    expect(typeColor('files')).toMatch(/^var\(--ap-chart-[1-8]\)$/);
  });
  it('keeps the neutral colour for any', () => {
    expect(typeColor('any')).toBe('var(--ap-text-muted)');
  });
});
