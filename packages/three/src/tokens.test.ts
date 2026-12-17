import { describe, expect, it } from 'vitest';
import { luminance, parseColor, readTokens, TOKEN_DEFAULTS, toHex } from './tokens';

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
      '--apds-acc': ' rgb(255, 0, 0) ',
      '--apds-bg': '#ffffff',
    };
    const t = readTokens((n) => vars[n] ?? '');
    expect(t.acc).toBe('#ff0000');
    expect(t.dark).toBe(false);
    expect(t.fg).toBe(TOKEN_DEFAULTS.fg);
  });
  it('falls back to the legacy --ap-* names', () => {
    const t = readTokens((n) => (n === '--ap-acc' ? '#00ff00' : ''));
    expect(t.acc).toBe('#00ff00');
  });
  it('ignores unparsable values and detects dark backgrounds', () => {
    const t = readTokens((n) => (n === '--apds-bg' ? '#101010' : n === '--apds-acc' ? 'nope' : ''));
    expect(t.acc).toBe(TOKEN_DEFAULTS.acc);
    expect(t.dark).toBe(true);
  });
  it('luminance orders black below white', () => {
    expect(luminance([0, 0, 0])).toBeLessThan(luminance([255, 255, 255]));
  });
});
