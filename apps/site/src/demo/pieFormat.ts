/**
 * pieFormat.ts: money and number formatting for the farm tables, in the language of the page.
 *
 * Where it lives: apps/site/src/demo. Problem: a price must read "22,00 $" in French and "$22.00" in English,
 * and sort as a number underneath. What it does: thin Intl wrappers, so tables keep the number in the
 * accessor (for sorting) and only format it in render. Prices are Canadian dollars.
 */
import type { Lang } from '../farm/domain';

const tag = (lang: Lang) => (lang === 'fr' ? 'fr-CA' : 'en-CA');

export const money = (n: number, lang: Lang): string =>
  new Intl.NumberFormat(tag(lang), { style: 'currency', currency: 'CAD' }).format(n);

export const decimal = (n: number, lang: Lang, digits = 1): string =>
  new Intl.NumberFormat(tag(lang), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);

export const whole = (n: number, lang: Lang): string => new Intl.NumberFormat(tag(lang)).format(n);

/** A typed number from an edit cell: comma or dot, never negative; null when it is not a number. */
export function parseAmount(raw: string): number | null {
  const n = Number(raw.replace(',', '.').replace(/[^0-9.]/g, ''));
  return raw.trim() !== '' && Number.isFinite(n) ? n : null;
}
