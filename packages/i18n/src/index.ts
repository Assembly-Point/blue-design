/**
 * index.ts: public entry point of @apds/i18n, the bilingual (fr and en) toolkit for every app
 *
 * Context: APDS ships in Quebec French first, with English second, and every app must follow the
 * same rules for language, number formatting and typography. Apps import from '@apds/i18n' only.
 * What it exposes, grouped: the React side (I18nProvider, useLocale, createI18n, LanguageSwitcher),
 * the message catalogs (defineMessages, translate, parityIssues, assertParity, the shared uiMessages),
 * the formatter (format, placeholders) and the Quebec typography helper (frTypography), plus the
 * locale rules (locale list, default fr, detection from URL, storage and browser, persistence).
 * Gotcha: this file only re-exports. The order of the URL, the stored choice and the browser
 * languages that decides the locale is written in locale.ts, not here.
 */
export {
  createI18n,
  currentLocale,
  I18nProvider,
  type I18nProviderProps,
  type TProps,
  useLocale,
} from './context';
export { format, placeholders, type Values } from './format';
export {
  LanguageSwitcher,
  type LanguageSwitcherProps,
  type SwitcherVariant,
} from './LanguageSwitcher';
export {
  DEFAULT_LOCALE,
  type DetectInput,
  detectBrowserLocale,
  detectLocale,
  isLocale,
  LOCALES,
  type Locale,
  matchLocale,
  persistLocale,
  STORAGE_KEY,
  URL_PARAM,
} from './locale';
export {
  assertParity,
  type Catalog,
  defineMessages,
  type Messages,
  type ParityIssue,
  parityIssues,
  registerCatalog,
  registeredCatalogs,
  setMissingKeyHandler,
  translate,
} from './messages';
export { defineNested, type MessageTree, type NestedMessages } from './nested';
export { frTypography } from './typography';
export { uiMessages } from './ui-messages';
