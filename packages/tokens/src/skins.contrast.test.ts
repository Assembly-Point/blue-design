import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const tokensCss = readFileSync(join(here, 'tokens.css'), 'utf8');
const skinsCss = readFileSync(join(here, 'skins.css'), 'utf8');

const SKIN_NAMES = [...skinsCss.matchAll(/\[data-skin="([a-z]+)"\]\s*\{/g)].map((m) => m[1] ?? '');

/**
 * Reads the colour a token takes for one skin and scheme. A later declaration in skins.css wins,
 * so the contrast block at the end of the file is read last. Tokens written as oklch or colour-mix
 * return null: this test only measures hex values.
 */
function tokenHex(skin: string, token: string, scheme: 'light' | 'dark'): string | null {
  const declaration = new RegExp(
    `--ap-${token}:\\s*(?:light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)|(#[0-9a-f]{6}))\\s*;`,
    'gi',
  );
  const skinBlocks = [
    ...skinsCss.matchAll(new RegExp(`\\[data-skin="${skin}"\\]\\s*\\{([^}]*)\\}`, 'g')),
  ]
    .map((m) => m[1] ?? '')
    .join('\n');
  const inSkin =
    [...skinBlocks.matchAll(declaration)].pop() ?? [...tokensCss.matchAll(declaration)][0];
  if (!inSkin) return null;
  if (inSkin[3]) return inSkin[3];
  return scheme === 'light' ? (inSkin[1] ?? null) : (inSkin[2] ?? null);
}

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(a: string, b: string): number {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

/** Foreground tokens that must reach 4.5:1 (text and status words) or 3:1 (form field edge). */
const TEXT_PAIRS: [string, string][] = [
  ['text-muted', 'surface'],
  ['text-muted', 'bg'],
  ['text-muted', 'surface-2'],
  ['ok', 'surface'],
  ['ok', 'bg'],
  ['warn', 'surface'],
  ['warn', 'bg'],
  ['danger', 'surface'],
  ['danger', 'bg'],
  ['info', 'surface'],
];
const FIELD_PAIRS: [string, string][] = [
  ['border-input', 'surface'],
  ['border-input', 'bg'],
  ['border-input', 'surface-2'],
];

describe('skin contrast (WCAG 2.2 AA, hex tokens)', () => {
  for (const skin of SKIN_NAMES) {
    for (const scheme of ['light', 'dark'] as const) {
      it(`${skin} ${scheme}: text and status words reach 4.5:1`, () => {
        for (const [fg, bg] of TEXT_PAIRS) {
          const foreground = tokenHex(skin, fg, scheme);
          const background = tokenHex(skin, bg, scheme);
          if (!foreground || !background) continue;
          expect(contrast(foreground, background), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
        }
      });

      it(`${skin} ${scheme}: form field edge reaches 3:1`, () => {
        for (const [fg, bg] of FIELD_PAIRS) {
          const edge = tokenHex(skin, fg, scheme);
          const background = tokenHex(skin, bg, scheme);
          if (!edge || !background) continue;
          expect(contrast(edge, background), `${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
        }
      });
    }
  }
});
