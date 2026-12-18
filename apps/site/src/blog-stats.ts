/**
 * blog-stats.ts: the season numbers the blog posts quote, computed from the one farm in farm/domain.ts.
 *
 * Where it lives: apps/site/src. Read by blog-farm-posts.ts.
 * Problem: a post that says "99 900 kg" while the dashboard says something else breaks the illusion that
 * the product is real. The numbers must come from the same data, never be typed twice.
 * What it does: sums fields, bushes, pies and buyers, and formats a number for the reader's language.
 * Gotcha: the harvest weight is an estimate (bushes x the variety's kg per bush), and the posts say so.
 */
import { BUYERS, FIELDS, PIES, VARIETIES } from './farm/domain';

export type StatsLang = 'fr' | 'en';

const variety = (id: string) => VARIETIES.find((v) => v.id === id);

/** Kilograms a field should give, from its bush count and its variety (an estimate, not a weighing). */
export function fieldKg(fieldId: string): number {
  const field = FIELDS.find((f) => f.id === fieldId);
  const v = field ? variety(field.variety) : undefined;
  return field && v ? Math.round(field.bushes * v.yieldKg) : 0;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export const SEASON = {
  hectares: Math.round(sum(FIELDS.map((f) => f.hectares)) * 10) / 10,
  bushes: sum(FIELDS.map((f) => f.bushes)),
  estimatedKg: sum(FIELDS.map((f) => fieldKg(f.id))),
  piesBaked: sum(PIES.map((p) => p.baked)),
  pieRevenueCad: Math.round(sum(PIES.map((p) => p.baked * p.priceCad))),
  pieCostCad: Math.round(sum(PIES.map((p) => p.baked * p.costCad))),
  /** Kilograms of berries that went into pies, from grams per pie times pies baked. */
  berriesInPiesKg: Math.round(sum(PIES.map((p) => (p.baked * p.berriesG) / 1000))),
  buyerKgPerWeek: sum(BUYERS.map((b) => b.kgPerWeek)),
  fieldCount: FIELDS.filter((f) => f.bushes > 0).length,
};

/** The three biggest planted fields by estimated weight, biggest first. */
export function topFields(n = 3): Array<{ id: string; name: string; kg: number }> {
  return FIELDS.map((f) => ({ id: f.id, name: f.name, kg: fieldKg(f.id) }))
    .sort((a, b) => b.kg - a.kg)
    .slice(0, n);
}

/** A whole number in the reader's language: 99 900 in French, 99,900 in English. */
export function num(value: number, lang: StatsLang): string {
  return Math.round(value).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA');
}

/** Dollars the way each language writes them: 41 517 $ and $41,517. */
export function cad(value: number, lang: StatsLang): string {
  return lang === 'fr' ? `${num(value, lang)} $` : `$${num(value, lang)}`;
}
