import { describe, expect, it } from 'vitest';
import { applyTheme, DEFAULT_THEME, normalizeTheme, type ThemeTarget } from './theme';

function fakeTarget(): ThemeTarget & { attrs: Map<string, string> } {
  const attrs = new Map<string, string>();
  return {
    attrs,
    setAttribute: (n, v) => void attrs.set(n, v),
    removeAttribute: (n) => void attrs.delete(n),
  };
}

describe('motion and density preferences', () => {
  it('default to following the system and comfortable spacing', () => {
    const t = normalizeTheme({});
    expect(t.motion).toBe('system');
    expect(t.density).toBe('comfortable');
    expect(DEFAULT_THEME.density).toBe('comfortable');
  });

  it('drop values that are not known', () => {
    const t = normalizeTheme({ motion: 'loud', density: 'huge' });
    expect(t.motion).toBe('system');
    expect(t.density).toBe('comfortable');
  });

  it('writes the attributes only when the person changed the default', () => {
    const target = fakeTarget();
    applyTheme(target, normalizeTheme({ motion: 'reduce', density: 'compact' }));
    expect(target.attrs.get('data-motion')).toBe('reduce');
    expect(target.attrs.get('data-density')).toBe('compact');

    applyTheme(target, normalizeTheme({}));
    expect(target.attrs.has('data-motion')).toBe(false);
    expect(target.attrs.has('data-density')).toBe(false);
  });
});

describe('app skins', () => {
  it('keeps the chess skin and writes it to data-skin', () => {
    const t = normalizeTheme({ skin: 'chess', mode: 'dark' });
    expect(t.skin).toBe('chess');
    const target = fakeTarget();
    applyTheme(target, t);
    expect(target.attrs.get('data-skin')).toBe('chess');
  });
});
