export {
  createI18n,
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
  translate,
} from './messages';
export { frTypography } from './typography';
export { uiMessages } from './ui-messages';
