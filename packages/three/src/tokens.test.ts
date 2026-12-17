import { describe, expect, it } from 'vitest';
import { luminance, mixColors, parseColor, readTokens, TOKEN_DEFAULTS, toHex } from './tokens';

describe('parseColor', () => {
  it('parses hex and rgb forms', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255]);
    expect(parseColor('#2f81f7')).toEqual([47, 129, 247]);
    expect(parseColor('rgb(10, 20, 30)')).toEqual([10, 20, 30]);
    expect(parseColor('rgba(10 20 30 / 0.5)')).toEqual([10, 20, 30]);
  });
  it('rejects junk', () => {
    expect(parseColor('banana')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
  it('round-trips through toHex', () => {
    expect(toHex([47, 129, 247])).toBe('#2f81f7');
  });
});

describe('readTokens', () => {
  it('reads --apds-* and normalises to hex', () => {
    const vars: Record<string, string> = {
      '--ap-accent': ' rgb(255, 0, 0) ',
      '--ap-bg': '#ffffff',
    };
    const t = readTokens((n) => vars[n] ?? '');
    expect(t.acc).toBe('#ff0000');
    expect(t.dark).toBe(false);
    expect(t.fg).toBe(TOKEN_DEFAULTS.fg);
  });
  it('falls back to the legacy --ap-* names', () => {
    const t = readTokens((n) => (n === '--ap-accent' ? '#00ff00' : ''));
    expect(t.acc).toBe('#00ff00');
  });
  it('ignores unparsable values and detects dark backgrounds', () => {
    const t = readTokens((n) => (n === '--ap-bg' ? '#101010' : n === '--ap-accent' ? 'nope' : ''));
    expect(t.acc).toBe(TOKEN_DEFAULTS.acc);
    expect(t.dark).toBe(true);
  });
  it('luminance orders black below white', () => {
    expect(luminance([0, 0, 0])).toBeLessThan(luminance([255, 255, 255]));
  });
});

describe('mixColors', () => {
  it('blends channels and returns the first colour when one does not parse', () => {
    expect(mixColors('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixColors('#102030', 'nope', 0.5)).toBe('#102030');
  });
});
