import { describe, expect, it } from 'vitest';
import { hexToHsv, hsvToHex, normaliseHex, PALETTE_SUGGESTIONS } from './colorMaths';

describe('normaliseHex', () => {
  it('expands short hex and lower-cases long hex', () => {
    expect(normaliseHex('#ABC')).toBe('#aabbcc');
    expect(normaliseHex(' #7CF2C4 ')).toBe('#7cf2c4');
  });

  it('rejects text that is not a colour', () => {
    expect(normaliseHex('#12')).toBeNull();
    expect(normaliseHex('#12345')).toBeNull();
    expect(normaliseHex('#zzzzzz')).toBeNull();
    expect(normaliseHex('blue')).toBeNull();
    expect(normaliseHex('')).toBeNull();
  });
});

describe('hex and HSV conversion', () => {
  it('round-trips every 6-digit colour in the palette', () => {
    for (const hex of PALETTE_SUGGESTIONS) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    }
  });

  it('reads pure red as hue 0 and full saturation', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 });
  });

  it('reads grey as zero saturation', () => {
    const grey = hexToHsv('#808080');
    expect(grey.s).toBe(0);
    expect(hsvToHex(grey)).toBe('#808080');
  });

  it('wraps a negative or over-360 hue back into the wheel', () => {
    expect(hsvToHex({ h: -120, s: 1, v: 1 })).toBe(hsvToHex({ h: 240, s: 1, v: 1 }));
    expect(hsvToHex({ h: 360, s: 1, v: 1 })).toBe('#ff0000');
  });
});

describe('PALETTE_SUGGESTIONS', () => {
  it('offers only valid 6-digit hex colours', () => {
    for (const hex of PALETTE_SUGGESTIONS) {
      expect(normaliseHex(hex)).toBe(hex);
    }
  });
});
