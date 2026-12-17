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
import { DEFAULT_LOCALE, detectBrowserLocale, type Locale, persistLocale } from './locale';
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
export function useMessages<K extends string>(messages: Messages<K>) {
  const { locale } = useLocale();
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
    useT: () => useMessages(messages),
    T: (props: TProps<K>) => createElement(Message<K>, { messages, ...props }),
    messages,
  };
}
