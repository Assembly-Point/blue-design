/**
 * format.ts: a small ICU-style message formatter for the translated strings
 *
 * Context: the strings in the apps contain variables and grammar that changes with the count or
 * gender of the thing named ("3 items", "1 élément", "she replied"). A plain string swap cannot
 * express that, so the catalogs use this mini-language instead, and every app gets the same rules.
 * What it implements: format(template, values, locale) fills in `{name}` placeholders, picks the
 * right branch of `{n, plural, ...}` (exact =0 first, then the CLDR plural rule for the language,
 * with `#` replaced by the localised number) and `{g, select, ...}`, and falls back to `other`.
 * placeholders() lists the variable names a template uses, which the parity test compares between
 * French and English. For French output, the text first gets Quebec typography (see typography.ts).
 * Gotcha: a missing value throws, on purpose, so a forgotten variable is caught in development.
 */
import type { Locale } from './locale';
import { frTypography } from './typography';

export type Values = Record<string, string | number>;

/** Index of the brace closing the one opened at `open`. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}' && --depth === 0) return i;
  }
  throw new Error(`i18n: unbalanced brace in "${s}"`);
}

/** Split "one {x} other {y}" into [selector, body] pairs. */
function options(src: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i);
    if (open < 0) break;
    const end = closing(src, open);
    out.push([src.slice(i, open).trim(), src.slice(open + 1, end)]);
    i = end + 1;
  }
  return out;
}

function render(tpl: string, values: Values, locale: Locale, hash?: string): string {
  let out = '';
  let i = 0;
  while (i < tpl.length) {
    const c = tpl[i];
    if (c === '#' && hash !== undefined) {
      out += hash;
      i++;
    } else if (c === '{') {
      const end = closing(tpl, i);
      out += argument(tpl.slice(i + 1, end), values, locale);
      i = end + 1;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

function argument(body: string, values: Values, locale: Locale): string {
  const comma = body.indexOf(',');
  const name = (comma < 0 ? body : body.slice(0, comma)).trim();
  const value = values[name];
  if (value === undefined) throw new Error(`i18n: missing value "${name}"`);
  if (comma < 0) return String(value);
  const rest = body.slice(comma + 1);
  const comma2 = rest.indexOf(',');
  const kind = rest.slice(0, comma2).trim();
  const opts = options(rest.slice(comma2 + 1));
  if (kind === 'select') {
    const hit = opts.find(([k]) => k === String(value)) ?? opts.find(([k]) => k === 'other');
    return hit ? render(hit[1], values, locale) : '';
  }
  if (kind === 'plural') {
    const n = Number(value);
    const exact = opts.find(([k]) => k === `=${n}`);
    const category = new Intl.PluralRules(locale).select(n);
    const hit = exact ?? opts.find(([k]) => k === category) ?? opts.find(([k]) => k === 'other');
    const shown = new Intl.NumberFormat(locale).format(n);
    return hit ? render(hit[1], values, locale, shown) : '';
  }
  throw new Error(`i18n: unknown argument type "${kind}"`);
}

/**
 * ICU-like formatter: `{name}`, `{n, plural, =0 {none} one {# item} other {# items}}`,
 * `{g, select, f {she} other {they}}`. French output gets Quebec typography.
 */
export function format(template: string, values: Values = {}, locale: Locale = 'fr'): string {
  const tpl = locale === 'fr' ? frTypography(template) : template;
  return render(tpl, values, locale);
}

/** Variable names a template needs, for the parity test. */
export function placeholders(template: string): string[] {
  const names = new Set<string>();
  const walk = (s: string) => {
    let i = 0;
    while (i < s.length) {
      if (s[i] !== '{') {
        i++;
        continue;
      }
      const end = closing(s, i);
      const body = s.slice(i + 1, end);
      const comma = body.indexOf(',');
      names.add((comma < 0 ? body : body.slice(0, comma)).trim());
      if (comma >= 0) {
        const rest = body.slice(comma + 1);
        for (const [, inner] of options(rest.slice(rest.indexOf(',') + 1))) walk(inner);
      }
      i = end + 1;
    }
  };
  walk(template);
  return [...names].sort();
}
