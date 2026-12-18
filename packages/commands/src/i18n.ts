/**
 * i18n.ts: the commands package's own strings and the language hook its panels use
 *
 * Context: strings are declared with defineMessages from @blue-design/i18n and registered, so one parity
 * test covers them. The language comes from the app's I18nProvider (useLocale); a panel may force
 * one with its lang prop. Command labels supplied by apps stay {fr, en} pairs read with localized().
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
export type Text = { fr: string; en: string };

export const commandsMessages = registerCatalog(
  'commands',
  defineMessages(
    {
      'Commands.History.Empty': 'Aucun résultat',
      'Commands.Palette.Empty': 'Aucun résultat',
      'Commands.Palette.Search.Placeholder': 'Rechercher une commande',
      'Commands.Palette.Voice.Start': 'Dicter la recherche',
      'Commands.Palette.Voice.Stop': 'Arrêter la dictée',
      'Commands.Palette.Label': 'Rechercher une commande',
      'Commands.Shortcuts.Close.Label': 'Fermer',
      'Commands.Palette.Close.Label': 'Fermer',
      'Commands.SearchBox.Search.Placeholder': 'Rechercher une commande',
      'Commands.SearchBox.Clear.Label': 'Effacer la recherche',
      'Commands.SearchBox.Clear.Tooltip': 'Effacer la recherche',
      'Commands.Undo.Label': 'Annuler',
      'Commands.Undo.Tooltip': 'Annuler',
      'Commands.Redo.Label': 'Rétablir',
      'Commands.Redo.Tooltip': 'Rétablir',
      'Commands.History.Title': 'Historique',
      'Commands.History.Label': 'Historique',
      'Commands.History.Before.Label': 'Avant',
      'Commands.History.After.Label': 'Après',
      'Commands.Shortcuts.Label': 'Raccourcis clavier',
      'Commands.Shortcuts.Title': 'Raccourcis clavier',
      'Commands.Shortcuts.Record.Placeholder': 'Appuyez sur une combinaison',
      'Commands.Shortcuts.Reset.Action': 'Réinitialiser',
      'Commands.Shortcuts.Reset.Label': 'Réinitialiser',
      'Commands.Shortcuts.Conflict.Label': 'Déjà utilisé par',
      'Commands.Shortcuts.Swap.Action': 'Remplacer',
      'Commands.Shortcuts.Cancel.Action': 'Annuler',
      'Commands.ContextMenu.More.Label': 'Plus d’actions',
      'Commands.AppMenu.Edit.Heading': 'Édition',
      'Commands.AppMenu.Link.Heading': 'Lien',
      'Commands.AppMenu.Image.Heading': 'Image',
      'Commands.AppMenu.Page.Heading': 'Page',
      'Commands.AppMenu.Undo.Label': 'Annuler',
      'Commands.AppMenu.Redo.Label': 'Rétablir',
      'Commands.AppMenu.Cut.Label': 'Couper',
      'Commands.AppMenu.Copy.Label': 'Copier',
      'Commands.AppMenu.Paste.Label': 'Coller',
      'Commands.AppMenu.SelectAll.Label': 'Tout sélectionner',
      'Commands.AppMenu.OpenLink.Label': 'Ouvrir le lien',
      'Commands.AppMenu.OpenLinkTab.Label': 'Ouvrir dans un nouvel onglet',
      'Commands.AppMenu.CopyLink.Label': 'Copier l’adresse du lien',
      'Commands.AppMenu.OpenImage.Label': 'Ouvrir l’image',
      'Commands.AppMenu.CopyImageAddress.Label': 'Copier l’adresse de l’image',
      'Commands.AppMenu.SaveImage.Label': 'Enregistrer l’image',
      'Commands.AppMenu.Back.Label': 'Page précédente',
      'Commands.AppMenu.Forward.Label': 'Page suivante',
      'Commands.AppMenu.Reload.Label': 'Actualiser',
      'Commands.AppMenu.Print.Label': 'Imprimer',
      'Commands.AppMenu.Menu.Label': 'Menu contextuel',
      'Commands.Palette.AskAi.Action': 'Demander à l’IA',
      'Commands.Palette.Loading': 'Recherche…',
      'Commands.History.Start.Label': 'État initial',
      'Commands.History.Compare.Label': 'Comparer',
      'Commands.History.NoChange.Empty': 'Aucune différence',
      'Commands.Palette.All.Label': 'Tout',
      'Commands.History.Filter.Placeholder': 'Filtrer les étapes',
      'Commands.History.Filter.Label': 'Filtrer les étapes',
      'Commands.History.DateFrom.Label': 'Du',
      'Commands.History.DateTo.Label': 'Au',
      'Commands.Demo.ContextMenu.Target.Description':
        'Clic droit ici, ou appui prolongé sur tactile',
    },
    {
      'Commands.History.Empty': 'No match',
      'Commands.Palette.Empty': 'No match',
      'Commands.Palette.Search.Placeholder': 'Search commands',
      'Commands.Palette.Voice.Start': 'Dictate the search',
      'Commands.Palette.Voice.Stop': 'Stop dictation',
      'Commands.Palette.Label': 'Search commands',
      'Commands.Shortcuts.Close.Label': 'Close',
      'Commands.Palette.Close.Label': 'Close',
      'Commands.SearchBox.Search.Placeholder': 'Search commands',
      'Commands.SearchBox.Clear.Label': 'Clear search',
      'Commands.SearchBox.Clear.Tooltip': 'Clear search',
      'Commands.Undo.Label': 'Undo',
      'Commands.Undo.Tooltip': 'Undo',
      'Commands.Redo.Label': 'Redo',
      'Commands.Redo.Tooltip': 'Redo',
      'Commands.History.Title': 'History',
      'Commands.History.Label': 'History',
      'Commands.History.Before.Label': 'Before',
      'Commands.History.After.Label': 'After',
      'Commands.Shortcuts.Label': 'Keyboard shortcuts',
      'Commands.Shortcuts.Title': 'Keyboard shortcuts',
      'Commands.Shortcuts.Record.Placeholder': 'Press a combination',
      'Commands.Shortcuts.Reset.Action': 'Reset',
      'Commands.Shortcuts.Reset.Label': 'Reset',
      'Commands.Shortcuts.Conflict.Label': 'Already used by',
      'Commands.Shortcuts.Swap.Action': 'Replace',
      'Commands.Shortcuts.Cancel.Action': 'Cancel',
      'Commands.ContextMenu.More.Label': 'More actions',
      'Commands.AppMenu.Edit.Heading': 'Edit',
      'Commands.AppMenu.Link.Heading': 'Link',
      'Commands.AppMenu.Image.Heading': 'Image',
      'Commands.AppMenu.Page.Heading': 'Page',
      'Commands.AppMenu.Undo.Label': 'Undo',
      'Commands.AppMenu.Redo.Label': 'Redo',
      'Commands.AppMenu.Cut.Label': 'Cut',
      'Commands.AppMenu.Copy.Label': 'Copy',
      'Commands.AppMenu.Paste.Label': 'Paste',
      'Commands.AppMenu.SelectAll.Label': 'Select all',
      'Commands.AppMenu.OpenLink.Label': 'Open link',
      'Commands.AppMenu.OpenLinkTab.Label': 'Open in a new tab',
      'Commands.AppMenu.CopyLink.Label': 'Copy link address',
      'Commands.AppMenu.OpenImage.Label': 'Open image',
      'Commands.AppMenu.CopyImageAddress.Label': 'Copy image address',
      'Commands.AppMenu.SaveImage.Label': 'Save image',
      'Commands.AppMenu.Back.Label': 'Previous page',
      'Commands.AppMenu.Forward.Label': 'Next page',
      'Commands.AppMenu.Reload.Label': 'Reload',
      'Commands.AppMenu.Print.Label': 'Print',
      'Commands.AppMenu.Menu.Label': 'Context menu',
      'Commands.Palette.AskAi.Action': 'Ask AI',
      'Commands.Palette.Loading': 'Searching…',
      'Commands.History.Start.Label': 'Initial state',
      'Commands.History.Compare.Label': 'Compare',
      'Commands.History.NoChange.Empty': 'No difference',
      'Commands.Palette.All.Label': 'All',
      'Commands.History.Filter.Placeholder': 'Filter steps',
      'Commands.History.Filter.Label': 'Filter steps',
      'Commands.History.DateFrom.Label': 'From',
      'Commands.History.DateTo.Label': 'To',
      'Commands.Demo.ContextMenu.Target.Description': 'Right-click here, or long-press on touch',
    },
  ),
);

export type MsgKey = keyof typeof commandsMessages.fr;

/** Reactive text for components (follows the app's locale). */
export const { useT: useCommandsT } = createI18n(commandsMessages);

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
