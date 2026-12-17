/**
 * colorMaths.ts: pure colour maths for the ColorPicker (hex and HSV conversion, suggestions).
 *
 * Where it lives: packages/ui, beside ColorPicker.tsx. Kept apart from the component so the
 * maths can be tested under Node without a DOM. Ported from Folding's colorpicker-maths.ts.
 *
 * Worth knowing: normaliseHex is forgiving about case and the leading "#" but strict about
 * length and digits: anything that is not 3 or 6 hex digits returns null.
 */

export interface Hsv {
  /** Hue in degrees, 0 to 360. */
  h: number;
  /** Saturation, 0 to 1. */
  s: number;
  /** Value (brightness), 0 to 1. */
  v: number;
}

/** Returns "#rrggbb" (lower case) for "#rgb" or "#rrggbb" input, or null if it is not a colour. */
export function normaliseHex(input: string): string | null {
  const text = input.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(text);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  const long = /^#([0-9a-f]{6})$/.exec(text);
  return long ? `#${long[1]}` : null;
}

export function hexToHsv(hex: string): Hsv {
  const normal = normaliseHex(hex) ?? '#000000';
  const red = Number.parseInt(normal.slice(1, 3), 16) / 255;
  const green = Number.parseInt(normal.slice(3, 5), 16) / 255;
  const blue = Number.parseInt(normal.slice(5, 7), 16) / 255;
  const highest = Math.max(red, green, blue);
  const lowest = Math.min(red, green, blue);
  const chroma = highest - lowest;
  let hue = 0;
  if (chroma > 0) {
    // The hue is which sextant of the colour wheel the dominant channel falls in.
    if (highest === red) hue = ((green - blue) / chroma) % 6;
    else if (highest === green) hue = (blue - red) / chroma + 2;
    else hue = (red - green) / chroma + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: highest === 0 ? 0 : chroma / highest, v: highest };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const hue = ((h % 360) + 360) % 360;
  const chroma = v * s;
  const secondary = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const offset = v - chroma;
  const sextant = Math.floor(hue / 60);
  const sectors: Array<[number, number, number]> = [
    [chroma, secondary, 0],
    [secondary, chroma, 0],
    [0, chroma, secondary],
    [0, secondary, chroma],
    [secondary, 0, chroma],
    [chroma, 0, secondary],
  ];
  const [red, green, blue] = sectors[sextant % 6] ?? [0, 0, 0];
  const toByte = (channel: number) =>
    Math.round((channel + offset) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(red)}${toByte(green)}${toByte(blue)}`;
}

/** Default suggestion palette: neutrals, then a hue sweep from warm to cool. */
export const PALETTE_SUGGESTIONS = [
  '#ffffff',
  '#c9ced6',
  '#6b7280',
  '#1d2438',
  '#0b0f1a',
  '#e5484d',
  '#ff9a2e',
  '#ffd27a',
  '#46c37b',
  '#5ef2ff',
  '#3b82f6',
  '#a78bfa',
  '#ff2e88',
  '#8b5a3c',
];
