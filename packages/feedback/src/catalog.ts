/**
 * catalog.ts: the French and English strings of the feedback package (notification bell and toasts)
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test. The
 * language follows the app's I18nProvider; a component may force one with its lang prop.
 */
import {
  createI18n,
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
      working: 'En cours',
      retry: 'Réessayer',
      failed: 'Échec',
      cancelled: 'Annulé',
      done: 'Terminé',
      confirm: 'Confirmer',
      somethingWrong: 'Une erreur est survenue',
      copyForAi: 'Copier pour l’IA',
      copied2: 'Copié',
      tryAgain: 'Réessayer',
      couldNotCopy: 'Copie impossible. Sélectionnez le texte et copiez-le à la main.',
      syncing: 'Synchronisation de {n, plural, one {# changement} other {# changements}}',
      offlinePending:
        'Vous êtes hors ligne. {n, plural, one {# changement sera synchronisé} other {# changements seront synchronisés}} à la reconnexion.',
      offlineSaved: 'Vous êtes hors ligne. Les changements sont enregistrés sur cet appareil.',
      pushUnsupported: 'Ce navigateur ne peut pas afficher de notifications système.',
      pushAreOn: 'Les notifications système sont activées.',
      pushBlocked:
        'Les notifications sont bloquées. Autorisez-les dans les réglages du site du navigateur.',
      pushTurnOn: 'Activer les notifications système',
      pushLabel: 'Notifications système',
      pushHint: 'Recevoir une alerte même quand l’application est fermée.',
      pushOn: 'Activées',
      pushOff: 'Désactivées',
      pushBusy: 'Un instant…',
      pushDenied: 'Bloquées. Autorisez-les dans les réglages du site du navigateur.',
      pushUnconfigured: 'Les notifications système ne sont pas encore configurées.',
      pushError: 'Le réglage n’a pas pu être enregistré. Réessayez.',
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
      working: 'Working',
      retry: 'Retry',
      failed: 'Failed',
      cancelled: 'Cancelled',
      done: 'Done',
      confirm: 'Confirm',
      somethingWrong: 'Something went wrong',
      copyForAi: 'Copy for AI',
      copied2: 'Copied',
      tryAgain: 'Try again',
      couldNotCopy: 'Could not copy. Select the text and copy it by hand.',
      syncing: 'Syncing {n, plural, one {# change} other {# changes}}',
      offlinePending:
        'You are offline. {n, plural, one {# change} other {# changes}} will sync when you reconnect.',
      offlineSaved: 'You are offline. Changes are saved on this device.',
      pushUnsupported: 'This browser cannot show system notifications.',
      pushAreOn: 'System notifications are on.',
      pushBlocked: 'Notifications are blocked. Allow them in the browser site settings.',
      pushTurnOn: 'Turn on system notifications',
      pushLabel: 'System notifications',
      pushHint: 'Get an alert even when the app is closed.',
      pushOn: 'On',
      pushOff: 'Off',
      pushBusy: 'One moment…',
      pushDenied: 'Blocked. Allow them in the browser site settings.',
      pushUnconfigured: 'System notifications are not set up yet.',
      pushError: 'The setting could not be saved. Try again.',
    },
  ),
);

export type MsgKey = keyof typeof feedbackMessages.fr;

/** One string in a language (the current one by default). */
export const { useT: useFeedbackT } = createI18n(feedbackMessages);

export const msg = (key: MsgKey, lang: Lang = currentLocale()): string =>
  translate(feedbackMessages, lang, key);

export const currentLang = currentLocale;

/** UI language: the forced one, else the app's current locale. */
export function useLang(forced?: Lang): Lang {
  const { locale } = useLocale();
  return forced ?? locale;
}
