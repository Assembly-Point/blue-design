/**
 * messages.ts: the French and English text of the feedback kit (bell, inbox, toasts, confirms).
 *
 * Where it lives: packages/feedback. APDS UI text lives in message files, never hard-coded in
 * the components, so the kit follows the language of the page it runs in.
 *
 * What it gives you: MSG is the table of keys, each with a fr and an en string (the French
 * is written in Quebec French). currentLang() reads the page language, useLang(forced) is the
 * hook that re-renders when it changes, and tr(key, lang) looks a string up.
 *
 * Worth knowing: add a key to MSG in both languages at once. A missing language would show an
 * undefined string, and a native speaker should check any new French copy.
 */
import { useEffect, useState } from 'react';

export type Lang = 'fr' | 'en';

export const MSG = {
  notifications: { fr: 'Notifications', en: 'Notifications' },
  unread: { fr: 'non lues', en: 'unread' },
  search: { fr: 'Rechercher dans les notifications', en: 'Search notifications' },
  clearSearch: { fr: 'Effacer la recherche', en: 'Clear search' },
  all: { fr: 'Toutes', en: 'All' },
  unreadOnly: { fr: 'Non lues', en: 'Unread' },
  info: { fr: 'Info', en: 'Info' },
  success: { fr: 'Succès', en: 'Success' },
  warning: { fr: 'Avertissement', en: 'Warning' },
  error: { fr: 'Erreur', en: 'Error' },
  markAllRead: { fr: 'Tout marquer lu', en: 'Mark all read' },
  clearAll: { fr: 'Tout effacer', en: 'Clear all' },
  clearAsk: { fr: 'Effacer toutes les notifications ?', en: 'Clear all notifications?' },
  clearYes: { fr: 'Effacer', en: 'Clear' },
  cancel: { fr: 'Annuler', en: 'Cancel' },
  cleared: { fr: 'Notifications effacées', en: 'Notifications cleared' },
  removed: { fr: 'Notification supprimée', en: 'Notification dismissed' },
  undo: { fr: 'Annuler', en: 'Undo' },
  open: { fr: 'Ouvrir', en: 'Open' },
  markRead: { fr: 'Marquer comme lue', en: 'Mark as read' },
  markUnread: { fr: 'Marquer comme non lue', en: 'Mark as unread' },
  dismiss: { fr: 'Fermer', en: 'Dismiss' },
  close: { fr: 'Fermer', en: 'Close' },
  today: { fr: "Aujourd'hui", en: 'Today' },
  earlier: { fr: 'Plus tôt', en: 'Earlier' },
  empty: {
    fr: 'Aucune notification. Tout est à jour.',
    en: 'No notifications. You are all caught up.',
  },
  noResults: { fr: 'Aucun résultat', en: 'No results' },
  noResultsHint: {
    fr: 'Essayez un autre mot ou retirez un filtre.',
    en: 'Try another word or remove a filter.',
  },
  resetFilters: { fr: 'Réinitialiser', en: 'Reset filters' },
  justNow: { fr: "À l'instant", en: 'Just now' },
  dismissAll: { fr: 'Tout fermer', en: 'Dismiss all' },
  more: { fr: 'de plus', en: 'more' },
  times: { fr: 'fois', en: 'times' },
  pushLabel: { fr: 'Notifications système', en: 'System notifications' },
  pushHint: {
    fr: 'Recevoir une alerte même quand l’application est fermée.',
    en: 'Get an alert even when the app is closed.',
  },
  pushOn: { fr: 'Activées', en: 'On' },
  pushOff: { fr: 'Désactivées', en: 'Off' },
  pushBusy: { fr: 'Un instant…', en: 'One moment…' },
  pushDenied: {
    fr: 'Bloquées. Autorisez-les dans les réglages du site du navigateur.',
    en: 'Blocked. Allow them in the browser site settings.',
  },
  pushUnsupported: {
    fr: 'Ce navigateur ne peut pas afficher de notifications système.',
    en: 'This browser cannot show system notifications.',
  },
  pushUnconfigured: {
    fr: 'Les notifications système ne sont pas encore configurées.',
    en: 'System notifications are not set up yet.',
  },
  pushError: {
    fr: 'Le réglage n’a pas pu être enregistré. Réessayez.',
    en: 'The setting could not be saved. Try again.',
  },
} as const satisfies Record<string, Record<Lang, string>>;

export type MsgKey = keyof typeof MSG;

const detect = (): Lang => {
  if (typeof document === 'undefined') return 'en';
  const l = document.documentElement.lang || navigator.language || 'en';
  return l.toLowerCase().startsWith('fr') ? 'fr' : 'en';
};

/** Language from <html lang>, for non-hook code. */
export const currentLang = detect;

/** UI language, following <html lang> unless forced. */
export function useLang(forced?: Lang): Lang {
  const [lang, setLang] = useState<Lang>(forced ?? detect());
  useEffect(() => {
    if (forced) return setLang(forced);
    const mo = new MutationObserver(() => setLang(detect()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => mo.disconnect();
  }, [forced]);
  return lang;
}

export const tr = (k: MsgKey, lang: Lang) => MSG[k][lang];
