import { describe, expect, it } from 'vitest';
import { applyTheme, DEFAULT_THEME, normalizeTheme, SCALES, type ThemeTarget } from './theme';

function fakeTarget(): ThemeTarget & { attrs: Record<string, string> } {
  const attrs: Record<string, string> = {};
  return {
    attrs,
    setAttribute: (name, value) => {
      attrs[name] = value;
    },
    removeAttribute: (name) => {
      delete attrs[name];
    },
  };
}

describe('UI scale', () => {
  it('offers 50 to 130 percent', () => {
    expect(SCALES).toEqual([50, 60, 70, 80, 90, 100, 115, 130]);
  });

  it('keeps every offered scale', () => {
    for (const scale of SCALES) {
      expect(normalizeTheme({ scale }).scale).toBe(scale);
    }
  });

  it('falls back to 100 for a scale outside the list', () => {
    expect(normalizeTheme({ scale: 40 }).scale).toBe(DEFAULT_THEME.scale);
    expect(normalizeTheme({ scale: 120 }).scale).toBe(DEFAULT_THEME.scale);
    expect(normalizeTheme({ scale: '130' }).scale).toBe(DEFAULT_THEME.scale);
  });

  it('writes the chosen scale to data-scale on the root', () => {
    const target = fakeTarget();
    applyTheme(target, normalizeTheme({ scale: 130 }));
    expect(target.attrs['data-scale']).toBe('130');
  });
});
