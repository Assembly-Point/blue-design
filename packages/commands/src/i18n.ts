/**
 * i18n.ts: the small French and English label set for the command kit, and the hook that follows the language
 *
 * Context: the command kit is shared by every app and can be dropped into a page that has no
 * i18n provider at all. So it carries its own few dozen labels (Search, Undo, Close, Keyboard
 * shortcuts and so on) instead of depending on @apds/i18n. Each label is a pair { fr, en }.
 * What it implements: Text and Lang describe a bilingual label, and pick() chooses the right side.
 * useLang() returns the current language and keeps following <html lang> through a MutationObserver,
 * so the kit switches language the moment the app does. detectLang() reads the same signal once.
 * MSG is the catalog of labels; it is checked with `satisfies`, so every entry is a bilingual pair.
 * Gotcha: when a language is passed in (forced), it wins and the observer is not started.
 */
import { useEffect, useState } from 'react';

export type Lang = 'fr' | 'en';
export type Text = { fr: string; en: string };

export const detectLang = (): Lang => {
  if (typeof document === 'undefined') return 'en';
  const l = document.documentElement.lang || navigator.language || 'en';
  return l.toLowerCase().startsWith('fr') ? 'fr' : 'en';
};

export const pick = (t: Text | string, lang: Lang) => (typeof t === 'string' ? t : t[lang]);

/** Current UI language, following <html lang>. */
export function useLang(forced?: Lang): Lang {
  const [lang, setLang] = useState<Lang>(forced ?? detectLang());
  useEffect(() => {
    if (forced) return setLang(forced);
    const mo = new MutationObserver(() => setLang(detectLang()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => mo.disconnect();
  }, [forced]);
  return lang;
}

export const MSG = {
  noMatch: { fr: 'Aucun résultat', en: 'No match' },
  search: { fr: 'Rechercher une commande', en: 'Search commands' },
  close: { fr: 'Fermer', en: 'Close' },
  clearSearch: { fr: 'Effacer la recherche', en: 'Clear search' },
  undo: { fr: 'Annuler', en: 'Undo' },
  redo: { fr: 'Rétablir', en: 'Redo' },
  history: { fr: 'Historique', en: 'History' },
  before: { fr: 'Avant', en: 'Before' },
  after: { fr: 'Après', en: 'After' },
  shortcuts: { fr: 'Raccourcis clavier', en: 'Keyboard shortcuts' },
  record: { fr: 'Appuyez sur une combinaison', en: 'Press a combination' },
  reset: { fr: 'Réinitialiser', en: 'Reset' },
  conflict: { fr: 'Déjà utilisé par', en: 'Already used by' },
  swap: { fr: 'Remplacer', en: 'Replace' },
  cancel: { fr: 'Annuler', en: 'Cancel' },
  more: { fr: 'Plus d’actions', en: 'More actions' },
  askAi: { fr: 'Demander à l’IA', en: 'Ask AI' },
  searching: { fr: 'Recherche…', en: 'Searching…' },
  start: { fr: 'État initial', en: 'Initial state' },
  compare: { fr: 'Comparer', en: 'Compare' },
  noChange: { fr: 'Aucune différence', en: 'No difference' },
  all: { fr: 'Tout', en: 'All' },
  filterText: { fr: 'Filtrer les étapes', en: 'Filter steps' },
  dateFrom: { fr: 'Du', en: 'From' },
  dateTo: { fr: 'Au', en: 'To' },
} satisfies Record<string, Text>;
