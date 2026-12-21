import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const tokensCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8');

/** Reads `--name: light-dark(#a, #b)` (or a single hex) and returns the colour for one scheme. */
function token(name: string, scheme: 'light' | 'dark'): string {
  const pattern = new RegExp(
    `--${name}:\\s*(?:light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)|(#[0-9a-f]{6}))`,
    'i',
  );
  const match = tokensCss.match(pattern);
  if (!match) throw new Error(`token --${name} not found as hex colours`);
  if (match[3]) return match[3];
  return scheme === 'light' ? (match[1] ?? '') : (match[2] ?? '');
}

/** WCAG relative luminance of a #rrggbb colour. */
function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG contrast ratio between two colours (1 to 21). */
function contrast(a: string, b: string): number {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

describe('token contrast (WCAG 2.2 AA)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    it(`form field edge is at least 3:1 on the surfaces it sits on (${scheme})`, () => {
      const edge = token('ap-border-input', scheme);
      expect(contrast(edge, token('ap-surface', scheme))).toBeGreaterThanOrEqual(3);
      expect(contrast(edge, token('ap-bg', scheme))).toBeGreaterThanOrEqual(3);
    });

    it(`white text on the danger fill is at least 4.5:1 (${scheme})`, () => {
      expect(
        contrast(token('ap-on-danger', scheme), token('ap-danger-solid', scheme)),
      ).toBeGreaterThanOrEqual(4.5);
    });

    it(`status and accent text pass 4.5:1 on surface (${scheme})`, () => {
      for (const name of ['ap-ok', 'ap-warn', 'ap-danger', 'ap-info', 'ap-accent']) {
        expect(
          contrast(token(name, scheme), token('ap-surface', scheme)),
          `--${name} on surface`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`text on the solid accent fill passes 4.5:1 (${scheme})`, () => {
      expect(
        contrast(token('ap-accent-text', scheme), token('ap-accent-solid', scheme)),
      ).toBeGreaterThanOrEqual(4.5);
    });

    it(`the focus ring is at least 3:1 on surface (${scheme})`, () => {
      expect(
        contrast(token('ap-accent', scheme), token('ap-surface', scheme)),
      ).toBeGreaterThanOrEqual(3);
    });

    it(`side fills are 3:1 and side inks 4.5:1 on every surface (${scheme})`, () => {
      for (const surface of ['ap-bg', 'ap-surface', 'ap-surface-2']) {
        const base = token(surface, scheme);
        for (const side of ['ap-side-1', 'ap-side-2']) {
          expect(contrast(token(side, scheme), base)).toBeGreaterThanOrEqual(3);
          expect(contrast(token(`${side}-ink`, scheme), base)).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it(`body text stays at least 4.5:1 on the text-diff fills (${scheme})`, () => {
      for (const fill of ['ap-diff-add', 'ap-diff-del']) {
        expect(
          contrast(token('ap-text', scheme), token(fill, scheme)),
          `--ap-text on --${fill}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`every severity step keeps 3:1 on surface and bg (${scheme})`, () => {
      for (let step = 1; step <= 6; step++) {
        const name = `ap-tier-${step}`;
        const alias = tokensCss.match(new RegExp(`--${name}:\\s*var\\(--([a-z0-9-]+)\\)`));
        const colour = token(alias?.[1] ?? name, scheme);
        for (const base of ['ap-surface', 'ap-bg']) {
          expect(
            contrast(colour, token(base, scheme)),
            `--${name} on ${base}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    });

    it(`severity steps are all different colours (${scheme})`, () => {
      const steps = [1, 2, 3, 4, 5, 6].map((step) => {
        const name = `ap-tier-${step}`;
        const alias = tokensCss.match(new RegExp(`--${name}:\\s*var\\(--([a-z0-9-]+)\\)`));
        return token(alias?.[1] ?? name, scheme).toLowerCase();
      });
      expect(new Set(steps).size).toBe(6);
    });

    it(`body and muted text pass 4.5:1 on surface (${scheme})`, () => {
      expect(
        contrast(token('ap-text', scheme), token('ap-surface', scheme)),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(token('ap-text-muted', scheme), token('ap-surface', scheme)),
      ).toBeGreaterThanOrEqual(4.5);
    });
  }
});
