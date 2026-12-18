/**
 * context.tsx: React glue that gives every component the current language and a translate function
 *
 * Context: a Blue Design app is bilingual, so any component may need to know whether the visitor is
 * reading French or English. This file holds that answer in one React context, set once near the
 * top of the app by I18nProvider, and exposes it to components through useLocale().
 * What it implements: I18nProvider picks the starting language (from an explicit prop, or by
 * detection), stores changes through setLocale, and keeps <html lang> in step. createI18n(messages)
 * is the one call an app makes at module level: it returns useT (a hook that translates a key) and
 * T (a component that renders a translated string), with keys checked against the catalog at
 * compile time.
 * Gotcha: pass persist={false} in tests, previews or server renders, so the choice is not written
 * to localStorage or the URL.
 */
import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Values } from './format';
import {
  DEFAULT_LOCALE,
  detectBrowserLocale,
  type Locale,
  matchLocale,
  persistLocale,
} from './locale';
import { type Messages, translate } from './messages';

interface LocaleState {
  locale: Locale;
  setLocale: (l: Locale) => void;
}

const LocaleContext = createContext<LocaleState>({ locale: DEFAULT_LOCALE, setLocale: () => {} });

export interface I18nProviderProps {
  children?: ReactNode;
  /** Skip detection (tests, previews, server render). */
  initialLocale?: Locale;
  /** Write the choice to localStorage and ?lang= (default true). */
  persist?: boolean;
}

export function I18nProvider({ children, initialLocale, persist = true }: I18nProviderProps) {
  const [locale, set] = useState<Locale>(() => initialLocale ?? detectBrowserLocale());
  const setLocale = useCallback(
    (l: Locale) => {
      set(l);
      if (persist) persistLocale(l);
    },
    [persist],
  );
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = locale;
  }, [locale]);
  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);

export interface TProps<K extends string> {
  id: K;
  values?: Values;
}

/** Translate function bound to the current locale. */
export function useMessages<K extends string>(messages: Messages<K>, forced?: Locale) {
  const { locale: current } = useLocale();
  const locale = forced ?? current;
  return useCallback(
    (key: K, values?: Values) => translate(messages, locale, key, values),
    [messages, locale],
  );
}

function Message<K extends string>({
  messages,
  id,
  values,
}: TProps<K> & { messages: Messages<K> }) {
  const t = useMessages(messages);
  return <>{t(id, values)}</>;
}

/**
 * Bind an app's catalogs: keys are checked against them at compile time.
 * Call once at module level: `export const { useT, T } = createI18n(messages)`.
 */
export function createI18n<K extends string>(messages: Messages<K>) {
  return {
    useT: (forced?: Locale) => useMessages(messages, forced),
    T: (props: TProps<K>) => createElement(Message<K>, { messages, ...props }),
    messages,
  };
}

/** Current locale outside React (event handlers, plain functions): the page language, else French. */
export function currentLocale(): Locale {
  if (typeof document === 'undefined') return DEFAULT_LOCALE;
  return matchLocale(document.documentElement.lang) ?? DEFAULT_LOCALE;
}
