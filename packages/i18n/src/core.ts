/**
 * core.ts: the lean entry of @blue-design/i18n that packages import for their own strings
 *
 * Context: @blue-design/i18n sits at layer 0 with no UI dependency (the LanguageSwitcher lives in @blue-design/ui).
 * Packages import '@blue-design/i18n/core' to declare and read their catalogs: it exports the catalog
 * helpers, hooks and locale rules, without the persistence and detection extras of the main entry.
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
export { DEFAULT_LOCALE, isLocale, LOCALES, type Locale, matchLocale } from './locale';
export {
  assertCatalog,
  assertParity,
  type Catalog,
  defineMessages,
  type KeyIssue,
  keyIssues,
  type Messages,
  parityIssues,
  registerCatalog,
  registeredCatalogs,
  setMissingKeyHandler,
  translate,
} from './messages';
export { defineNested, type MessageTree, type NestedMessages } from './nested';
