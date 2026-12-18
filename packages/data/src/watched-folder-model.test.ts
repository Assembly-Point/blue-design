import { describe, expect, it } from 'vitest';
import { truncateMiddle } from './watched-folder-model';

describe('truncateMiddle', () => {
  it('returns a short path unchanged', () => {
    expect(truncateMiddle('/photos/2026', 48)).toBe('/photos/2026');
  });

  it('keeps the start and the end of a long path, at most max characters', () => {
    const path = 'C:/Users/demersa/Pictures/Imports/2026/decembre/famille/fete';
    const out = truncateMiddle(path, 20);
    expect(out.length).toBe(20);
    expect(out.startsWith('C:/Users')).toBe(true);
    expect(out.endsWith('famille/fete')).toBe(false);
    expect(out.endsWith('fete')).toBe(true);
    expect(out).toContain('…');
  });
});
