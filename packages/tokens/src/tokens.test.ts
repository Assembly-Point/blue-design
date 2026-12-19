import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTER,
  filterOpacity,
  isFilterTime,
  MAX_OPACITY,
  normalizeFilter,
} from './blueFilter';
import { FIRST_PAINT_SCRIPT } from './firstPaint';
import {
  applyTheme,
  createThemeStore,
  DEFAULT_THEME,
  type KeyValueStorage,
  LEGACY_THEME_KEY,
  loadTheme,
  normalizeTheme,
  resolveMode,
  SKINS,
  THEME_KEY,
} from './theme';
import { createUnitsStore, formatLength, parseLength } from './units';

const at = (h: number, m = 0) => new Date(2026, 0, 1, h, m);

function memory(initial: Record<string, string> = {}): KeyValueStorage & { data: typeof initial } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

function fakeEl() {
  const attrs: Record<string, string> = {};
  return {
    attrs,
    setAttribute: (k: string, v: string) => {
      attrs[k] = v;
    },
    removeAttribute: (k: string) => {
      delete attrs[k];
    },
  };
}

describe('blue filter', () => {
  it('handles a window that wraps midnight', () => {
    const f = { start: '22:00', end: '06:00' };
    expect(isFilterTime(at(23), f)).toBe(true);
    expect(isFilterTime(at(5, 59), f)).toBe(true);
    expect(isFilterTime(at(6), f)).toBe(false);
    expect(isFilterTime(at(12), f)).toBe(false);
  });

  it('caps opacity at 0.6 and follows the manual switch when not automatic', () => {
    const on = { ...DEFAULT_FILTER, on: true, strength: 5 };
    expect(filterOpacity(at(12), on)).toBe(MAX_OPACITY);
    expect(filterOpacity(at(12), { ...on, on: false })).toBe(0);
    const auto = { ...DEFAULT_FILTER, automatic: true, strength: 0.5 };
    expect(filterOpacity(at(23), auto)).toBeCloseTo(0.3);
    expect(filterOpacity(at(12), auto)).toBe(0);
  });

  it('repairs invalid stored data', () => {
    const f = normalizeFilter({ start: '25:00', strength: Number.NaN, on: 'yes' });
    expect(f).toEqual(DEFAULT_FILTER);
  });
});

describe('theme store', () => {
  it('falls back field by field on invalid data', () => {
    const t = normalizeTheme({ skin: 'nope', mode: 'dark', scale: 77 });
    expect(t.skin).toBe('default');
    expect(t.mode).toBe('dark');
    expect(t.scale).toBe(100);
  });

  it('resolves auto from the system and omits data-mode for auto', () => {
    expect(resolveMode('auto', true)).toBe('dark');
    expect(resolveMode('light', true)).toBe('light');
    const el = fakeEl();
    applyTheme(el, { ...DEFAULT_THEME, skin: 'glass', mode: 'dark', scale: 115 });
    expect(el.attrs).toEqual({ 'data-skin': 'glass', 'data-mode': 'dark', 'data-scale': '115' });
    applyTheme(el, DEFAULT_THEME);
    expect(el.attrs['data-mode']).toBeUndefined();
  });

  it('persists, applies and notifies on set', () => {
    const storage = memory();
    const el = fakeEl();
    const store = createThemeStore(storage, el);
    let calls = 0;
    store.subscribe(() => calls++);
    store.set({ skin: 'candy', scale: 130 });
    expect(calls).toBe(1);
    expect(el.attrs['data-skin']).toBe('candy');
    expect(loadTheme(storage)).toMatchObject({ skin: 'candy', scale: 130 });
    expect(createThemeStore(storage).get().skin).toBe('candy');
  });

  it('survives corrupt storage', () => {
    expect(loadTheme(memory({ [THEME_KEY]: '{oops' }))).toEqual(DEFAULT_THEME);
  });

  it('migrates the mode saved by the former ui store', () => {
    const old = JSON.stringify({ state: { theme: 'light' }, version: 0 });
    expect(loadTheme(memory({ [LEGACY_THEME_KEY]: old })).mode).toBe('light');
    expect(loadTheme(memory({ [LEGACY_THEME_KEY]: '{oops' }))).toEqual(DEFAULT_THEME);
  });
});

describe('first paint script', () => {
  function run(stored: string | null) {
    const el = fakeEl();
    const doc = { documentElement: el };
    const ls = { getItem: () => stored };
    new Function('document', 'localStorage', FIRST_PAINT_SCRIPT)(doc, ls);
    return el.attrs;
  }

  it('applies the saved theme the same way applyTheme does', () => {
    const state = {
      ...DEFAULT_THEME,
      skin: 'soft' as const,
      mode: 'dark' as const,
      scale: 90 as const,
    };
    const expected = fakeEl();
    applyTheme(expected, state);
    expect(run(JSON.stringify(state))).toEqual(expected.attrs);
  });

  it('falls back to defaults on missing or corrupt data', () => {
    expect(run(null)).toEqual({ 'data-skin': 'default', 'data-scale': '100' });
    expect(run('{bad')['data-skin']).toBe('default');
  });

  it('is injected into the apps index.html files at build time from the single source', () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), '../../../apps');
    for (const app of ['site'])
      expect(readFileSync(join(root, app, 'index.html'), 'utf8')).toContain('<!--first-paint-->');
  });

  it('keeps the mode saved by the former ui store', () => {
    const old = JSON.stringify({ state: { theme: 'light' } });
    const el = fakeEl();
    const ls = { getItem: (k: string) => (k === LEGACY_THEME_KEY ? old : null) };
    new Function('document', 'localStorage', FIRST_PAINT_SCRIPT)({ documentElement: el }, ls);
    expect(el.attrs['data-mode']).toBe('light');
  });
});

describe('units', () => {
  it('formats in mm, in and both', () => {
    expect(formatLength(25.4, 'mm')).toBe('25.4 mm');
    expect(formatLength(25.4, 'in')).toBe('1 in');
    expect(formatLength(210, 'both')).toBe('210 mm (8.27 in)');
  });

  it('parses lengths with units and decimal commas', () => {
    expect(parseLength('210')).toBe(210);
    expect(parseLength('1 in')).toBeCloseTo(25.4);
    expect(parseLength('8,5', 'in')).toBeCloseTo(215.9);
    expect(parseLength('abc')).toBeNull();
  });

  it('persists the choice and ignores invalid values', () => {
    const storage = memory();
    const store = createUnitsStore(storage);
    store.set({ units: 'both' });
    expect(createUnitsStore(storage).get().units).toBe('both');
    expect(createUnitsStore(memory({ 'ap.units': '{"units":"furlong"}' })).get().units).toBe('mm');
  });
});

describe('scrollbar theming', () => {
  const dir = dirname(fileURLToPath(import.meta.url));
  const tokens = readFileSync(join(dir, 'tokens.css'), 'utf8');
  const skins = readFileSync(join(dir, 'skins.css'), 'utf8');

  it('draws the keyboard focus ring in the focus colour (the accent by default), as an outline economy mode cannot remove', () => {
    const start = tokens.indexOf(':focus-visible:not(.blue-design-bare)');
    expect(start).toBeGreaterThan(-1);
    const rule = tokens.slice(start, tokens.indexOf('}', start));
    expect(rule).toContain(
      'outline: var(--ap-focus-width) solid var(--ap-focus-ring-color) !important',
    );
    expect(tokens).toMatch(/--ap-focus-ring-color: var\(--ap-accent\)/);
    expect(rule).not.toMatch(/box-shadow/);
    // Default skin keeps the accent ring; skins and custom colours override --ap-focus.
    expect(tokens).toContain('--ap-focus: var(--ap-accent);');
    expect(skins).toMatch(/--ap-focus:/);
  });

  it('styles scrollbars from tokens only, with no hard-coded colour', () => {
    const rules = tokens.slice(tokens.indexOf('/* Scrollbars: standards'));
    expect(rules).toContain('scrollbar-color: var(--ap-scrollbar-thumb) var(--ap-scrollbar-track)');
    for (const sel of [
      '::-webkit-scrollbar-thumb:hover',
      '::-webkit-scrollbar-corner',
      '::-webkit-scrollbar-button',
    ]) {
      expect(rules).toContain(sel);
    }
    expect(rules.match(/#[0-9a-f]{3,8}\b|rgb\(/gi)).toBeNull();
  });

  it('defines the thumb and track in the base set and in every skin but default', () => {
    expect(tokens).toMatch(/--ap-scrollbar-thumb: light-dark/);
    for (const skin of SKINS.filter((s) => s !== 'default')) {
      const block = skins.slice(skins.indexOf(`[data-skin="${skin}"]`)).split('}')[0] ?? '';
      expect(block, skin).toContain('--ap-scrollbar-thumb:');
      expect(block, skin).toContain('--ap-scrollbar-track:');
    }
  });

  it('offers dense and overlay variants', () => {
    expect(tokens).toContain('[data-scrollbar="dense"]');
    expect(tokens).toContain('[data-scrollbar="overlay"]');
  });
});
