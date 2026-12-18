/**
 * format.ts: number and date formatting for the farm pages, in Québec French or Canadian English.
 *
 * Where it lives: apps/site/src/farm. Used by the dashboard widgets.
 * Problem: "27 000 kg", "168 000 $" and "24 juil." are written differently in each language, and the
 * demo must never show a US-style number in the French UI.
 * What it does: one object per language with ready formatters. Dates are formatted in UTC so the frozen
 * demo day (TODAY_MS) reads the same in every time zone.
 */
import type { Lang } from './domain';

export interface FarmFormat {
  num: (n: number) => string;
  compact: (n: number) => string;
  cad: (n: number) => string;
  pct: (n: number, digits?: number) => string;
  shortDate: (ms: number) => string;
  longDate: (ms: number) => string;
  weekday: (ms: number) => string;
}

export function farmFormat(lang: Lang): FarmFormat {
  const locale = lang === 'fr' ? 'fr-CA' : 'en-CA';
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  const cad = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  });
  const date = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts });
  const short = date({ day: 'numeric', month: 'short' });
  const long = date({ day: 'numeric', month: 'long' });
  const week = date({ weekday: 'short' });
  return {
    num: (n) => num.format(n),
    compact: (n) => compact.format(n),
    cad: (n) => cad.format(n),
    pct: (n, digits = 0) =>
      new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: digits,
      }).format(n / 100),
    shortDate: (ms) => short.format(ms),
    longDate: (ms) => long.format(ms),
    weekday: (ms) => week.format(ms),
  };
}
