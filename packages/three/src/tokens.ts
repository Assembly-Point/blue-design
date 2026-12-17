/**
 * tokens.ts: the colour bridge between the page theme and the 3D scenes.
 *
 * Where it lives: packages/three. Every colour a 3D object uses comes from here, so a 3D view follows the
 * active skin and light or dark mode, the same as the HTML around it.
 *
 * What it gives you: SceneTokens (background, panel, line, fg, mute and colours). readDomTokens() reads
 * the --ap-* CSS variables from the page, and TOKEN_DEFAULTS are the fallback values. parseColor, toHex,
 * luminance and mixColors are the small colour helpers that turn CSS strings into numbers for Three.js
 * and back.
 *
 * Worth knowing: change a colour in the theme CSS, not in a 3D file. The colour helpers are tested in
 * tokens.test.ts.
 */

export interface SceneTokens {
  bg: string;
  panel: string;
  line: string;
  fg: string;
  mute: string;
  acc: string;
  ok: string;
  warn: string;
  bad: string;
  /** True when the background is dark. */
  dark: boolean;
}

export const TOKEN_DEFAULTS: SceneTokens = {
  bg: '#0d1117',
  panel: '#151b23',
  line: '#262e38',
  fg: '#e6edf3',
  mute: '#8b949e',
  acc: '#2f81f7',
  ok: '#3fb950',
  warn: '#d29922',
  bad: '#f85149',
  dark: true,
};

const NAMES: Record<Exclude<keyof SceneTokens, 'dark'>, string> = {
  bg: 'bg',
  panel: 'surface',
  line: 'border',
  fg: 'text',
  mute: 'text-muted',
  acc: 'accent',
  ok: 'ok',
  warn: 'warn',
  bad: 'danger',
};

/** Parses #rgb, #rrggbb, rgb()/rgba() to 0..255 channels, or null. */
export function parseColor(input: string): [number, number, number] | null {
  const s = input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
  if (hex?.[1]) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [
      Number.parseInt(h.slice(0, 2), 16),
      Number.parseInt(h.slice(2, 4), 16),
      Number.parseInt(h.slice(4, 6), 16),
    ];
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

/** Channels to #rrggbb, so three.js always gets a format it parses. */
export function toHex([r, g, b]: [number, number, number]): string {
  const h = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** Relative luminance 0..1 (sRGB, WCAG weights). */
export function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Linear blend of two colours by `t` (0 = a, 1 = b); returns `a` when either does not parse. */
export function mixColors(a: string, b: string, t: number): string {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return a;
  return toHex([
    ca[0] + (cb[0] - ca[0]) * t,
    ca[1] + (cb[1] - ca[1]) * t,
    ca[2] + (cb[2] - ca[2]) * t,
  ]);
}

export type StyleReader = (name: string) => string;

/** Builds tokens from a reader of CSS variables. Falls back per token to defaults. */
export function readTokens(read: StyleReader): SceneTokens {
  const out = { ...TOKEN_DEFAULTS };
  for (const key of Object.keys(NAMES) as (keyof typeof NAMES)[]) {
    const n = NAMES[key];
    const raw = read(`--ap-${n}`).trim();
    const rgb = raw ? parseColor(raw) : null;
    if (rgb) out[key] = toHex(rgb);
  }
  const bg = parseColor(out.bg);
  out.dark = bg ? luminance(bg) < 0.4 : true;
  return out;
}

/** Reads tokens from a live element (default: the document root). */
export function readDomTokens(el?: Element): SceneTokens {
  if (typeof document === 'undefined') return TOKEN_DEFAULTS;
  const target = el ?? document.documentElement;
  // Tokens use light-dark(), which a custom property keeps unresolved. A probe element's `color`
  // is resolved by the browser to rgb(), so read every token through it.
  const probe = document.createElement('span');
  probe.style.display = 'none';
  target.appendChild(probe);
  try {
    return readTokens((name) => {
      probe.style.color = '';
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    });
  } finally {
    probe.remove();
  }
}
