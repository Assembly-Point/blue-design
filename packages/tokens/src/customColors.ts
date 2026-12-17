/**
 * customColors.ts: the colours a person chooses on top of a skin, one set for light mode and one for dark.
 *
 * Context: every skin sets its colours in tokens and skins.css. A person who wants another primary
 * colour, or other surfaces, changes them here. The choice is kept per mode, because a background
 * that reads well in light mode is usually wrong in dark mode.
 * What it implements: the list of colour roles and the CSS variable each one sets, the validation
 * of stored hex values, the CSS that applies them (one block per mode, following the OS in auto
 * mode), the accent text colour that stays readable on the chosen primary, and a probe that reads
 * the colours the page is really using, so the editor can show them.
 * Gotcha: only the roles listed in COLOR_ROLES are written. A new token needs a role here and a
 * label in catalog.ts, or it cannot be customised.
 */

export const COLOR_ROLES = [
  'primary',
  'background',
  'surface',
  'surface2',
  'border',
  'text',
  'muted',
  'focus',
  'ok',
  'warn',
  'danger',
  'info',
  'chart1',
  'chart2',
  'chart3',
  'chart4',
  'chart5',
  'chart6',
  'chart7',
  'chart8',
] as const;
export type ColorRole = (typeof COLOR_ROLES)[number];

export type ColorSet = Partial<Record<ColorRole, string>>;
export interface CustomColors {
  light: ColorSet;
  dark: ColorSet;
}

/** The token each role sets. `primary` also sets the derived accent colours (see declarations). */
const ROLE_VAR: Record<ColorRole, string> = {
  primary: '--ap-accent',
  background: '--ap-bg',
  surface: '--ap-surface',
  surface2: '--ap-surface-2',
  border: '--ap-border',
  text: '--ap-text',
  muted: '--ap-text-muted',
  focus: '--ap-focus',
  ok: '--ap-ok',
  warn: '--ap-warn',
  danger: '--ap-danger',
  info: '--ap-info',
  chart1: '--ap-chart-1',
  chart2: '--ap-chart-2',
  chart3: '--ap-chart-3',
  chart4: '--ap-chart-4',
  chart5: '--ap-chart-5',
  chart6: '--ap-chart-6',
  chart7: '--ap-chart-7',
  chart8: '--ap-chart-8',
};

const HEX = /^#[0-9a-f]{6}$/i;

export const NO_CUSTOM_COLORS: CustomColors = { light: {}, dark: {} };

/** Keeps only the roles whose value is a #rrggbb colour. Anything else is dropped. */
export function normalizeColors(raw: unknown): ColorSet {
  const out: ColorSet = {};
  if (typeof raw !== 'object' || raw === null) return out;
  const r = raw as Record<string, unknown>;
  for (const role of COLOR_ROLES) {
    const v = r[role];
    if (typeof v === 'string' && HEX.test(v)) out[role] = v.toLowerCase();
  }
  return out;
}

export function normalizeCustom(raw: unknown): CustomColors {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return { light: normalizeColors(r.light), dark: normalizeColors(r.dark) };
}

const channel = (c: number): number => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** Black or white, whichever has the higher contrast against the given #rrggbb colour. */
export function readableOn(hex: string): '#000000' | '#ffffff' {
  const [r, g, b] = [1, 3, 5].map((i) => channel(Number.parseInt(hex.slice(i, i + 2), 16)));
  const luminance = 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  return luminance > 0.179 ? '#000000' : '#ffffff';
}

function declarations(set: ColorSet): string {
  const out: string[] = [];
  for (const role of COLOR_ROLES) {
    const value = set[role];
    if (value) out.push(`${ROLE_VAR[role]}: ${value};`);
  }
  const primary = set.primary;
  if (primary) {
    out.push(
      `--ap-accent-solid: ${primary};`,
      `--ap-accent-text: ${readableOn(primary)};`,
      `--ap-accent-soft: color-mix(in srgb, ${primary} 16%, transparent);`,
    );
  }
  return out.join(' ');
}

/**
 * The CSS for both modes. html[data-mode] wins when the person picked a mode; the media queries
 * cover auto, where the OS decides. Specificity (0,2,1) beats every skin block (0,1,0).
 */
export function customCss(custom: CustomColors): string {
  const light = declarations(custom.light);
  const dark = declarations(custom.dark);
  const rules: string[] = [];
  if (light) {
    rules.push(
      `html[data-mode="light"] { ${light} }`,
      `@media (prefers-color-scheme: light) { html:not([data-mode="dark"]) { ${light} } }`,
    );
  }
  if (dark) {
    rules.push(
      `html[data-mode="dark"] { ${dark} }`,
      `@media (prefers-color-scheme: dark) { html:not([data-mode="light"]) { ${dark} } }`,
    );
  }
  return rules.join('\n');
}

const STYLE_ID = 'ap-custom-colors';

/** Writes the custom colours into one <style> element in the document head. */
export function applyCustomStyle(doc: Document, custom: CustomColors): void {
  let el = doc.getElementById(STYLE_ID);
  if (!el) {
    el = doc.createElement('style');
    el.id = STYLE_ID;
    doc.head.append(el);
  }
  el.textContent = customCss(custom);
}

const toHex = (css: string): string => {
  const parts = (css.match(/[\d.]+/g) ?? []).slice(0, 3).map((n) => Math.round(Number(n)));
  if (parts.length < 3) return '#000000';
  return `#${parts.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
};

/**
 * The colour each role has right now, as the page resolves it (skin, mode and custom colours).
 * The editor shows these, so an unset colour still shows what it currently is.
 */
export function probeColors(doc: Document): Record<ColorRole, string> {
  const probe = doc.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  doc.body.append(probe);
  const out = {} as Record<ColorRole, string>;
  for (const role of COLOR_ROLES) {
    probe.style.backgroundColor = `var(${ROLE_VAR[role]})`;
    out[role] = toHex(doc.defaultView?.getComputedStyle(probe).backgroundColor ?? '');
  }
  probe.remove();
  return out;
}
