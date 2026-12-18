import { useLocale } from '@blue-design/i18n';
import type { Lang } from './docTopics';

/** The language for long, bilingual content: French unless the reader chose English. */
export function useLang(): Lang {
  const { locale } = useLocale();
  return locale === 'en' ? 'en' : 'fr';
}
