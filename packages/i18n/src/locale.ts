/**
 * locale.ts: the language rules of Blue Design: which languages exist, and how the current one is chosen
 *
 * Context: Blue Design is French first (Quebec), English second. Every app must pick the same language
 * the same way, and must keep the choice when the visitor comes back or shares a link. This file
 * holds those rules, with no React in it, so they can be tested and reused by the provider.
 * What it implements: the supported locales (LOCALES, default fr), the storage key and URL
 * parameter (?lang=), and detectLocale(), which decides in this order: the URL parameter, the
 * stored choice, then the browser languages, then the default. matchLocale() reduces a tag such
 * as "fr-CA" to "fr". persistLocale() saves the choice to localStorage and to the URL, so a link
 * restores the same language.
 * Gotcha: both detectBrowserLocale() and persistLocale() are safe during server rendering, because
 * they check that window exists first. Blocked storage is ignored, never an error.
 */
export const LOCALES = ['fr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

import { registerKey } from '@blue-design/core/storage';

export const STORAGE_KEY = 'ap-lang';
/** The chosen language, as the bare string 'fr' or 'en'. */
const localeKey = registerKey<string | null>({
  key: STORAGE_KEY,
  version: 1,
  label: 'Language',
  fallback: null,
  format: 'string',
});
export const URL_PARAM = 'lang';

export const isLocale = (v: unknown): v is Locale => LOCALES.includes(v as Locale);

/** "fr-CA" -> "fr"; undefined when unsupported. */
export function matchLocale(tag: string | null | undefined): Locale | undefined {
  const base = tag?.toLowerCase().split('-')[0];
  return isLocale(base) ? base : undefined;
}

export interface DetectInput {
  /** location.search */
  search?: string;
  /** stored value */
  stored?: string | null;
  /** navigator.languages */
  languages?: readonly string[];
  fallback?: Locale;
}

/** Order: URL ?lang, stored choice, browser languages, default (fr). */
export function detectLocale({
  search = '',
  stored,
  languages = [],
  fallback = DEFAULT_LOCALE,
}: DetectInput): Locale {
  const fromUrl = matchLocale(new URLSearchParams(search).get(URL_PARAM));
  if (fromUrl) return fromUrl;
  const fromStore = matchLocale(stored);
  if (fromStore) return fromStore;
  for (const tag of languages) {
    const hit = matchLocale(tag);
    if (hit) return hit;
  }
  return fallback;
}

/** Detect from the real browser; safe on the server. */
export function detectBrowserLocale(fallback: Locale = DEFAULT_LOCALE): Locale {
  if (typeof window === 'undefined') return fallback;
  const stored = localeKey.get();
  return detectLocale({
    search: window.location.search,
    stored,
    languages: navigator.languages?.length ? navigator.languages : [navigator.language],
    fallback,
  });
}

/** Put the locale on <html lang>, unless a regional tag of the same language (fr-CA) is already there. */
export function setPageLanguage(locale: Locale): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (matchLocale(root.lang) !== locale) root.lang = locale;
}

export function persistLocale(locale: Locale, url = true): void {
  if (typeof window === 'undefined') return;
  localeKey.set(locale);
  if (url) {
    const u = new URL(window.location.href);
    u.searchParams.set(URL_PARAM, locale);
    window.history.replaceState(window.history.state, '', u);
  }
  setPageLanguage(locale);
}
