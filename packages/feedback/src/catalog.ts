/**
 * catalog.ts: the French and English strings of the feedback package (notification bell and toasts)
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test. The
 * language follows the app's I18nProvider; a component may force one with its lang prop.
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

export const feedbackMessages = registerCatalog(
  'feedback',
  defineMessages(
    {
      notifications: 'Notifications',
      unread: 'non lues',
      search: 'Rechercher dans les notifications',
      clearSearch: 'Effacer la recherche',
      all: 'Toutes',
      unreadOnly: 'Non lues',
      info: 'Info',
      success: 'Succès',
      warning: 'Avertissement',
      error: 'Erreur',
      markAllRead: 'Tout marquer lu',
      clearAll: 'Tout effacer',
      clearAsk: 'Effacer toutes les notifications ?',
      clearYes: 'Effacer',
      cancel: 'Annuler',
      cleared: 'Notifications effacées',
      removed: 'Notification supprimée',
      undo: 'Annuler',
      open: 'Ouvrir',
      markRead: 'Marquer comme lue',
      markUnread: 'Marquer comme non lue',
      dismiss: 'Fermer',
      close: 'Fermer',
      today: "Aujourd'hui",
      earlier: 'Plus tôt',
      empty: 'Aucune notification. Tout est à jour.',
      noResults: 'Aucun résultat',
      noResultsHint: 'Essayez un autre mot ou retirez un filtre.',
      resetFilters: 'Réinitialiser',
      justNow: "À l'instant",
      dismissAll: 'Tout fermer',
      more: 'de plus',
      times: 'fois',
    },
    {
      notifications: 'Notifications',
      unread: 'unread',
      search: 'Search notifications',
      clearSearch: 'Clear search',
      all: 'All',
      unreadOnly: 'Unread',
      info: 'Info',
      success: 'Success',
      warning: 'Warning',
      error: 'Error',
      markAllRead: 'Mark all read',
      clearAll: 'Clear all',
      clearAsk: 'Clear all notifications?',
      clearYes: 'Clear',
      cancel: 'Cancel',
      cleared: 'Notifications cleared',
      removed: 'Notification dismissed',
      undo: 'Undo',
      open: 'Open',
      markRead: 'Mark as read',
      markUnread: 'Mark as unread',
      dismiss: 'Dismiss',
      close: 'Close',
      today: 'Today',
      earlier: 'Earlier',
      empty: 'No notifications. You are all caught up.',
      noResults: 'No results',
      noResultsHint: 'Try another word or remove a filter.',
      resetFilters: 'Reset filters',
      justNow: 'Just now',
      dismissAll: 'Dismiss all',
      more: 'more',
      times: 'times',
    },
  ),
);

export type MsgKey = keyof typeof feedbackMessages.fr;

/** One string in a language (the current one by default). */
export const msg = (key: MsgKey, lang: Lang = currentLocale()): string =>
  translate(feedbackMessages, lang, key);

export const currentLang = currentLocale;

/** UI language: the forced one, else the app's current locale. */
export function useLang(forced?: Lang): Lang {
  const { locale } = useLocale();
  return forced ?? locale;
}
