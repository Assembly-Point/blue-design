/**
 * i18n.ts: the commands package's own strings and the language hook its panels use
 *
 * Context: strings are declared with defineMessages from @apds/i18n and registered, so one parity
 * test covers them. The language comes from the app's I18nProvider (useLocale); a panel may force
 * one with its lang prop. Command labels supplied by apps stay {fr, en} pairs read with localized().
 */
import {
  currentLocale,
  defineMessages,
  type Locale,
  registerCatalog,
  translate,
  useLocale,
} from '@apds/i18n/core';

export type Lang = Locale;
export type Text = { fr: string; en: string };

export const commandsMessages = registerCatalog(
  'commands',
  defineMessages(
    {
      noMatch: 'Aucun résultat',
      search: 'Rechercher une commande',
      close: 'Fermer',
      clearSearch: 'Effacer la recherche',
      undo: 'Annuler',
      redo: 'Rétablir',
      history: 'Historique',
      before: 'Avant',
      after: 'Après',
      shortcuts: 'Raccourcis clavier',
      record: 'Appuyez sur une combinaison',
      reset: 'Réinitialiser',
      conflict: 'Déjà utilisé par',
      swap: 'Remplacer',
      cancel: 'Annuler',
      more: 'Plus d’actions',
      askAi: 'Demander à l’IA',
      searching: 'Recherche…',
      start: 'État initial',
      compare: 'Comparer',
      noChange: 'Aucune différence',
      all: 'Tout',
      filterText: 'Filtrer les étapes',
      dateFrom: 'Du',
      dateTo: 'Au',
    },
    {
      noMatch: 'No match',
      search: 'Search commands',
      close: 'Close',
      clearSearch: 'Clear search',
      undo: 'Undo',
      redo: 'Redo',
      history: 'History',
      before: 'Before',
      after: 'After',
      shortcuts: 'Keyboard shortcuts',
      record: 'Press a combination',
      reset: 'Reset',
      conflict: 'Already used by',
      swap: 'Replace',
      cancel: 'Cancel',
      more: 'More actions',
      askAi: 'Ask AI',
      searching: 'Searching…',
      start: 'Initial state',
      compare: 'Compare',
      noChange: 'No difference',
      all: 'All',
      filterText: 'Filter steps',
      dateFrom: 'From',
      dateTo: 'To',
    },
  ),
);

export type MsgKey = keyof typeof commandsMessages.fr;

/** One of this package's strings in a language (the current one by default). */
export const msg = (key: MsgKey, lang: Lang = currentLocale()): string =>
  translate(commandsMessages, lang, key);

/** A label an app supplies as a {fr, en} pair (or a plain string). */
export const localized = (t: Text | string, lang: Lang): string =>
  typeof t === 'string' ? t : t[lang];

/** The language to render in: the forced one, else the app's current locale. */
export function useLang(forced?: Lang): Lang {
  const { locale } = useLocale();
  return forced ?? locale;
}
