import { useLang } from '../useLang';

/**
 * useTx: picks the French or English side of a farm sentence.
 * Demos carry their own farm-world copy as (fr, en) pairs next to the component, so the sentence and the
 * component it shows stay on one screen of code.
 */
export function useTx(): (fr: string, en: string) => string {
  const lang = useLang();
  return (fr, en) => (lang === 'fr' ? fr : en);
}
