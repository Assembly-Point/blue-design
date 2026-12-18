import { describe, expect, it } from 'vitest';
import { customCss, normalizeCustom, readableOn } from './customColors';
import { normalizeTheme, SKINS } from './theme';

describe('custom colours', () => {
  it('keeps only valid hex colours and lowercases them', () => {
    const c = normalizeCustom({
      light: { primary: '#0B6B4C', text: 'red', background: '#12345' },
      dark: { nope: '#ffffff' },
    });
    expect(c).toEqual({ light: { primary: '#0b6b4c' }, dark: {} });
  });

  it('repairs a stored theme that has bad custom colours', () => {
    const t = normalizeTheme({ custom: { light: { danger: 42 } } });
    expect(t.custom).toEqual({ light: {}, dark: {} });
    expect(normalizeTheme(null).custom).toEqual({ light: {}, dark: {} });
  });

  it('writes each mode under its own selector, and derives the accent colours from primary', () => {
    const css = customCss({ light: { primary: '#0b6b4c' }, dark: { background: '#101010' } });
    expect(css).toContain('html[data-mode="light"] {');
    expect(css).toContain('--ap-accent: #0b6b4c;');
    expect(css).toContain('--ap-accent-solid: #0b6b4c;');
    expect(css).toContain('--ap-accent-soft: color-mix(in srgb, #0b6b4c 16%, transparent);');
    expect(css).toContain('html[data-mode="dark"] {');
    expect(css).toContain('--ap-bg: #101010;');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
  });

  it('writes nothing for a mode with no colours chosen', () => {
    const css = customCss({ light: {}, dark: { text: '#eeeeee' } });
    expect(css).not.toContain('html[data-mode="light"]');
    expect(css).not.toContain('prefers-color-scheme: light');
  });

  it('picks black or white for the text on a primary colour, whichever reads better', () => {
    expect(readableOn('#ffffff')).toBe('#000000');
    expect(readableOn('#000000')).toBe('#ffffff');
    expect(readableOn('#0b6b4c')).toBe('#ffffff');
    expect(readableOn('#7cf2c4')).toBe('#000000');
  });

  it('accepts every skin and only the listed skins', () => {
    expect(SKINS).toContain('arctic');
    expect(normalizeTheme({ skin: 'foret' }).skin).toBe('foret');
    expect(normalizeTheme({ skin: 'neon' }).skin).toBe('default');
  });
});
