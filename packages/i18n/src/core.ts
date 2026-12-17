/**
 * core.ts: the part of @apds/i18n that packages below the UI layer can import
 *
 * Context: the full entry point pulls in LanguageSwitcher, which depends on @apds/ui, and ui depends on
 * tokens. A package like tokens importing '@apds/i18n' would therefore form a cycle. This entry
 * exports the catalogs, hooks and locale rules with no UI dependency, so every package can use
 * '@apds/i18n/core' for its strings.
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
  assertParity,
  type Catalog,
  defineMessages,
  type Messages,
  parityIssues,
  registerCatalog,
  registeredCatalogs,
  setMissingKeyHandler,
  translate,
} from './messages';
export { defineNested, type MessageTree, type NestedMessages } from './nested';
