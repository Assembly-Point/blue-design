/**
 * catalog.ts: the French and English strings of the feedback package (notification bell and toasts)
 *
 * Context: declared with defineMessages from @blue-design/i18n and registered for the parity test. The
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
} from '@blue-design/i18n/core';

export type Lang = Locale;

export const feedbackMessages = registerCatalog(
  'feedback',
  defineMessages(
    {
      'Feedback.Bell.Title': 'Notifications',
      'Feedback.Bell.Unread.Label': 'non lues',
      'Feedback.Bell.Search.Placeholder': 'Rechercher dans les notifications',
      'Feedback.Bell.ClearSearch.Label': 'Effacer la recherche',
      'Feedback.Bell.Filter.All': 'Toutes',
      'Feedback.Bell.Filter.UnreadOnly': 'Non lues',
      'Feedback.Bell.Filter.Info': 'Info',
      'Feedback.Bell.Filter.Success': 'Succès',
      'Feedback.Bell.Filter.Warning': 'Avertissement',
      'Feedback.Bell.Filter.Error': 'Erreur',
      'Feedback.Bell.MarkAllRead.Action': 'Tout marquer lu',
      'Feedback.Bell.ClearAll.Action': 'Tout effacer',
      'Feedback.Bell.ClearAsk.Title': 'Effacer toutes les notifications?',
      'Feedback.Bell.ClearYes.Action': 'Effacer',
      'Feedback.Bell.Cleared.Title': 'Notifications effacées',
      'Feedback.Bell.Removed.Title': 'Notification supprimée',
      'Feedback.Bell.Undo.Action': 'Annuler',
      'Feedback.Bell.Open.Action': 'Ouvrir',
      'Feedback.Bell.MarkRead.Action': 'Marquer comme lue',
      'Feedback.Bell.MarkUnread.Action': 'Marquer comme non lue',
      'Feedback.Bell.Dismiss.Action': 'Fermer',
      'Feedback.Bell.Close.Label': 'Fermer',
      'Feedback.Bell.Group.Today.Title': 'Aujourd’hui',
      'Feedback.Bell.Group.Earlier.Title': 'Plus tôt',
      'Feedback.Bell.Empty': 'Aucune notification. Tout est à jour.',
      'Feedback.Bell.NoResults.Title': 'Aucun résultat',
      'Feedback.Bell.NoResults.Description': 'Essayez un autre mot ou retirez un filtre.',
      'Feedback.Bell.ResetFilters.Action': 'Réinitialiser',
      'Feedback.Bell.Time.JustNow': 'À l’instant',
      'Feedback.Bell.Row.Unread.Label': 'Non lues',
      'Feedback.Toast.DismissAll.Action': 'Tout fermer',
      'Feedback.Toast.Hidden.Label': 'de plus',
      'Feedback.Toast.Times.Label': 'fois',
      'Feedback.Toast.Close.Label': 'Fermer',
      'Feedback.AsyncButton.Loading': 'En cours',
      'Feedback.AsyncButton.Retry.Action': 'Réessayer',
      'Feedback.AsyncButton.Failed': 'Échec',
      'Feedback.AsyncButton.Cancelled': 'Annulé',
      'Feedback.AsyncButton.Done': 'Terminé',
      'Feedback.AsyncButton.Cancel.Action': 'Annuler',
      'Feedback.Confirm.Ok.Action': 'Confirmer',
      'Feedback.Confirm.Cancel.Action': 'Annuler',
      'Feedback.Sheet.Close.Label': 'Fermer',
      'Feedback.ErrorBlock.Title': 'Une erreur est survenue',
      'Feedback.ErrorBlock.CopyForAi.Action': 'Copier pour l’IA',
      'Feedback.ErrorBlock.Copied': 'Copié',
      'Feedback.ErrorBlock.TryAgain.Action': 'Réessayer',
      'Feedback.ErrorBlock.CopyFailed.Error':
        'Copie impossible. Sélectionnez le texte et copiez-le à la main.',
      'Feedback.Offline.Syncing.Title':
        'Synchronisation de {n, plural, one {# changement} other {# changements}}',
      'Feedback.Offline.Pending.Description':
        'Vous êtes hors ligne. {n, plural, one {# changement sera synchronisé} other {# changements seront synchronisés}} à la reconnexion.',
      'Feedback.Offline.Saved.Description':
        'Vous êtes hors ligne. Les changements sont enregistrés sur cet appareil.',
      'Feedback.PushPrompt.Unsupported.Description':
        'Ce navigateur ne peut pas afficher de notifications système.',
      'Feedback.PushPrompt.Granted.Description': 'Les notifications système sont activées.',
      'Feedback.PushPrompt.Denied.Description':
        'Les notifications sont bloquées. Autorisez-les dans les réglages du site du navigateur.',
      'Feedback.PushPrompt.TurnOn.Action': 'Activer les notifications système',
      'Feedback.PushToggle.Title': 'Notifications système',
      'Feedback.PushToggle.Hint.Description':
        'Recevoir une alerte même quand l’application est fermée.',
      'Feedback.PushToggle.On': 'Activées',
      'Feedback.PushToggle.Off': 'Désactivées',
      'Feedback.PushToggle.Busy.Description': 'Un instant…',
      'Feedback.PushToggle.Denied.Description':
        'Bloquées. Autorisez-les dans les réglages du site du navigateur.',
      'Feedback.PushToggle.Unconfigured.Description':
        'Les notifications système ne sont pas encore configurées.',
      'Feedback.PushToggle.Unsupported.Description':
        'Ce navigateur ne peut pas afficher de notifications système.',
      'Feedback.PushToggle.Error': 'Le réglage n’a pas pu être enregistré. Réessayez.',
      'Feedback.Demo.Toast.Notify.Action': 'Notifier',
      'Feedback.Demo.Toast.Repeat.Action': 'Déclencher le même toast 5 fois',
      'Feedback.Demo.Toast.Vary.Action': 'Déclencher un toast différent à chaque fois',
      'Feedback.Demo.Toast.Synced.Title': 'Synchronisation terminée',
      'Feedback.Demo.Toast.Step.Title': 'Étape de synchronisation {n}',
      'Feedback.Demo.Toast.Step.Description': 'Chaque toast a son propre titre.',
      'Feedback.Demo.Toast.Saved.Title': 'Projet enregistré',
      'Feedback.Demo.Toast.Saved.Description': 'Toutes les modifications sont enregistrées.',
      'Feedback.Demo.Toast.Deleted.Title': 'Élément supprimé',
      'Feedback.Demo.Undo.Delete.Action': 'Supprimer avec annulation',
      'Feedback.Demo.Undo.Restored.Status': 'Restauré',
      'Feedback.Demo.Undo.Deleted.Status': 'Supprimé définitivement',
      'Feedback.Demo.Bell.Add.Action': 'Ajouter une notification',
      'Feedback.Demo.Bell.Update.Title': 'Mise à jour {n}',
      'Feedback.Demo.Bell.Backup.Title': 'Sauvegarde terminée',
      'Feedback.Demo.Bell.SyncFailed.Title': 'Échec de la synchronisation',
      'Feedback.Demo.Bell.SyncFailed.Description': 'Le serveur n’a pas répondu.',
      'Feedback.Demo.Bell.NewVersion.Title': 'Nouvelle version prête',
      'Feedback.Demo.InlineConfirm.Delete.Label': 'Supprimer le compte',
      'Feedback.Demo.InlineConfirm.Delete.Description':
        'Cela supprime votre compte. C’est irréversible.',
      'Feedback.Demo.InlineConfirm.Deleted.Status': 'Supprimé',
      'Feedback.Demo.InlineConfirm.Kept.Status': 'Conservé',
      'Feedback.Demo.ConfirmSheet.Remove.Action': 'Retirer l’équipe',
      'Feedback.Demo.ConfirmSheet.Title': 'Retirer cette équipe?',
      'Feedback.Demo.ConfirmSheet.Description': 'Chaque membre perd l’accès. C’est irréversible.',
      'Feedback.Demo.Sheet.Open.Action': 'Ouvrir la feuille',
      'Feedback.Demo.Sheet.Title': 'Détails',
      'Feedback.Demo.Sheet.Description':
        'Appuyez sur Retour, Échap ou sur le bouton de fermeture. Le focus revient au bouton d’origine.',
      'Feedback.Demo.Async.Save.Action': 'Enregistrer les modifications',
      'Feedback.Demo.Offline.Description':
        'Passez hors ligne dans le panneau réseau des outils de développement pour le voir.',
      'Feedback.Demo.Reconnect.Open.Action': 'Simuler une perte de connexion',
      'Feedback.Reconnect.Title': 'Reconnexion au serveur',
      'Feedback.Reconnect.Retrying.Title': 'Nouvelle tentative de connexion',
      'Feedback.Reconnect.NextRetry.Description': 'Prochaine tentative dans {s} s.',
      'Feedback.Reconnect.LastActivity.Label': 'Dernière activité du serveur',
      'Feedback.Reconnect.LastActivity.Unknown': 'Aucune activité reçue pour l’instant',
      'Feedback.Reconnect.Queue.Description':
        '{n, plural, one {# modification attend} other {# modifications attendent}} la reconnexion.',
      'Feedback.Reconnect.Stats.Label': 'Ressources du serveur',
      'Feedback.Reconnect.Retry.Action': 'Réessayer maintenant',
      'Feedback.Reconnect.Back.Title': 'Connexion au serveur rétablie',
    },
    {
      'Feedback.Bell.Title': 'Notifications',
      'Feedback.Bell.Unread.Label': 'unread',
      'Feedback.Bell.Search.Placeholder': 'Search notifications',
      'Feedback.Bell.ClearSearch.Label': 'Clear search',
      'Feedback.Bell.Filter.All': 'All',
      'Feedback.Bell.Filter.UnreadOnly': 'Unread',
      'Feedback.Bell.Filter.Info': 'Info',
      'Feedback.Bell.Filter.Success': 'Success',
      'Feedback.Bell.Filter.Warning': 'Warning',
      'Feedback.Bell.Filter.Error': 'Error',
      'Feedback.Bell.MarkAllRead.Action': 'Mark all read',
      'Feedback.Bell.ClearAll.Action': 'Clear all',
      'Feedback.Bell.ClearAsk.Title': 'Clear all notifications?',
      'Feedback.Bell.ClearYes.Action': 'Clear',
      'Feedback.Bell.Cleared.Title': 'Notifications cleared',
      'Feedback.Bell.Removed.Title': 'Notification dismissed',
      'Feedback.Bell.Undo.Action': 'Undo',
      'Feedback.Bell.Open.Action': 'Open',
      'Feedback.Bell.MarkRead.Action': 'Mark as read',
      'Feedback.Bell.MarkUnread.Action': 'Mark as unread',
      'Feedback.Bell.Dismiss.Action': 'Dismiss',
      'Feedback.Bell.Close.Label': 'Close',
      'Feedback.Bell.Group.Today.Title': 'Today',
      'Feedback.Bell.Group.Earlier.Title': 'Earlier',
      'Feedback.Bell.Empty': 'No notifications. You are all caught up.',
      'Feedback.Bell.NoResults.Title': 'No results',
      'Feedback.Bell.NoResults.Description': 'Try another word or remove a filter.',
      'Feedback.Bell.ResetFilters.Action': 'Reset filters',
      'Feedback.Bell.Time.JustNow': 'Just now',
      'Feedback.Bell.Row.Unread.Label': 'Unread',
      'Feedback.Toast.DismissAll.Action': 'Dismiss all',
      'Feedback.Toast.Hidden.Label': 'more',
      'Feedback.Toast.Times.Label': 'times',
      'Feedback.Toast.Close.Label': 'Close',
      'Feedback.AsyncButton.Loading': 'Working',
      'Feedback.AsyncButton.Retry.Action': 'Retry',
      'Feedback.AsyncButton.Failed': 'Failed',
      'Feedback.AsyncButton.Cancelled': 'Cancelled',
      'Feedback.AsyncButton.Done': 'Done',
      'Feedback.AsyncButton.Cancel.Action': 'Cancel',
      'Feedback.Confirm.Ok.Action': 'Confirm',
      'Feedback.Confirm.Cancel.Action': 'Cancel',
      'Feedback.Sheet.Close.Label': 'Close',
      'Feedback.ErrorBlock.Title': 'Something went wrong',
      'Feedback.ErrorBlock.CopyForAi.Action': 'Copy for AI',
      'Feedback.ErrorBlock.Copied': 'Copied',
      'Feedback.ErrorBlock.TryAgain.Action': 'Try again',
      'Feedback.ErrorBlock.CopyFailed.Error':
        'Could not copy. Select the text and copy it by hand.',
      'Feedback.Offline.Syncing.Title': 'Syncing {n, plural, one {# change} other {# changes}}',
      'Feedback.Offline.Pending.Description':
        'You are offline. {n, plural, one {# change} other {# changes}} will sync when you reconnect.',
      'Feedback.Offline.Saved.Description': 'You are offline. Changes are saved on this device.',
      'Feedback.PushPrompt.Unsupported.Description':
        'This browser cannot show system notifications.',
      'Feedback.PushPrompt.Granted.Description': 'System notifications are on.',
      'Feedback.PushPrompt.Denied.Description':
        'Notifications are blocked. Allow them in the browser site settings.',
      'Feedback.PushPrompt.TurnOn.Action': 'Turn on system notifications',
      'Feedback.PushToggle.Title': 'System notifications',
      'Feedback.PushToggle.Hint.Description': 'Get an alert even when the app is closed.',
      'Feedback.PushToggle.On': 'On',
      'Feedback.PushToggle.Off': 'Off',
      'Feedback.PushToggle.Busy.Description': 'One moment…',
      'Feedback.PushToggle.Denied.Description': 'Blocked. Allow them in the browser site settings.',
      'Feedback.PushToggle.Unconfigured.Description': 'System notifications are not set up yet.',
      'Feedback.PushToggle.Unsupported.Description':
        'This browser cannot show system notifications.',
      'Feedback.PushToggle.Error': 'The setting could not be saved. Try again.',
      'Feedback.Demo.Toast.Notify.Action': 'Notify',
      'Feedback.Demo.Toast.Repeat.Action': 'Fire the same toast 5 times',
      'Feedback.Demo.Toast.Vary.Action': 'Fire a different toast each time',
      'Feedback.Demo.Toast.Synced.Title': 'Sync complete',
      'Feedback.Demo.Toast.Step.Title': 'Sync step {n}',
      'Feedback.Demo.Toast.Step.Description': 'Each toast has its own title.',
      'Feedback.Demo.Toast.Saved.Title': 'Project saved',
      'Feedback.Demo.Toast.Saved.Description': 'All changes are stored.',
      'Feedback.Demo.Toast.Deleted.Title': 'Item deleted',
      'Feedback.Demo.Undo.Delete.Action': 'Delete with undo',
      'Feedback.Demo.Undo.Restored.Status': 'Restored',
      'Feedback.Demo.Undo.Deleted.Status': 'Deleted for good',
      'Feedback.Demo.Bell.Add.Action': 'Add one',
      'Feedback.Demo.Bell.Update.Title': 'Update {n}',
      'Feedback.Demo.Bell.Backup.Title': 'Backup finished',
      'Feedback.Demo.Bell.SyncFailed.Title': 'Sync failed',
      'Feedback.Demo.Bell.SyncFailed.Description': 'Server did not answer.',
      'Feedback.Demo.Bell.NewVersion.Title': 'New version ready',
      'Feedback.Demo.InlineConfirm.Delete.Label': 'Delete account',
      'Feedback.Demo.InlineConfirm.Delete.Description':
        'This removes your account and cannot be undone.',
      'Feedback.Demo.InlineConfirm.Deleted.Status': 'Deleted',
      'Feedback.Demo.InlineConfirm.Kept.Status': 'Kept',
      'Feedback.Demo.ConfirmSheet.Remove.Action': 'Remove team',
      'Feedback.Demo.ConfirmSheet.Title': 'Remove this team?',
      'Feedback.Demo.ConfirmSheet.Description': 'Every member loses access. This cannot be undone.',
      'Feedback.Demo.Sheet.Open.Action': 'Open sheet',
      'Feedback.Demo.Sheet.Title': 'Details',
      'Feedback.Demo.Sheet.Description':
        'Press Back, Escape or the close button. Focus returns to the opener.',
      'Feedback.Demo.Async.Save.Action': 'Save changes',
      'Feedback.Demo.Offline.Description': 'Toggle offline in DevTools network panel to see it.',
      'Feedback.Demo.Reconnect.Open.Action': 'Simulate a connection loss',
      'Feedback.Reconnect.Title': 'Reconnecting to the server',
      'Feedback.Reconnect.Retrying.Title': 'Retrying the connection',
      'Feedback.Reconnect.NextRetry.Description': 'Next attempt in {s} s.',
      'Feedback.Reconnect.LastActivity.Label': 'Last server activity',
      'Feedback.Reconnect.LastActivity.Unknown': 'No activity received yet',
      'Feedback.Reconnect.Queue.Description':
        '{n, plural, one {# change} other {# changes}} waiting to sync.',
      'Feedback.Reconnect.Stats.Label': 'Server resources',
      'Feedback.Reconnect.Retry.Action': 'Retry now',
      'Feedback.Reconnect.Back.Title': 'Connection to the server restored',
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
