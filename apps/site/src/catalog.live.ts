import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** Strings of the side-by-side demos (LiveDemos.tsx). The shadcn/ui side is a lookalike, not the package. French is the source. */
export const liveMessages = registerCatalog(
  'site.live',
  defineMessages(
    {
      'Site.Live.Intro.Title': 'Côte à côte, en direct',
      'Site.Live.Intro.Description':
        'À gauche, le vrai composant Blue Design. À droite, le style par défaut de shadcn/ui, recréé ici avec les mêmes tailles et couleurs : pas le vrai paquet.',
      'Site.Live.Button.Title': 'Bouton',
      'Site.Live.Button.Save.Action': 'Enregistrer',
      'Site.Live.Button.Copy.Action': 'Copier',
      'Site.Live.Button.Edit.Action': 'Modifier',
      'Site.Live.Button.Delete.Action': 'Supprimer',
      'Site.Live.TextField.Title': 'Champ de texte',
      'Site.Live.TextField.Label': 'Nom du projet',
      'Site.Live.TextField.Placeholder': 'Réfection du toit',
      'Site.Live.Menu.Title': 'Menu',
      'Site.Live.Menu.Action': 'Actions',
      'Site.Live.Menu.Edit.Label': 'Modifier',
      'Site.Live.Menu.Duplicate.Label': 'Dupliquer',
      'Site.Live.Menu.Delete.Label': 'Supprimer',
      'Site.Live.Popup.Title': 'Fenêtre',
      'Site.Live.Popup.Open.Action': 'Ouvrir la fenêtre',
      'Site.Live.Dialog.Label': 'Supprimer le projet',
      'Site.Live.Dialog.Title': 'Supprimer le projet?',
      'Site.Live.Dialog.Description': 'Cette action est irréversible.',
      'Site.Live.Dialog.Cancel.Action': 'Annuler',
      'Site.Live.Dialog.Delete.Action': 'Supprimer',
      'Site.Live.Slider.Title': 'Curseur',
      'Site.Live.Slider.Label': 'Volume',
      'Site.Live.Slider.Value.Label': 'Volume : {v} %',
    },
    {
      'Site.Live.Intro.Title': 'Side by side, live',
      'Site.Live.Intro.Description':
        'Left is the real Blue Design component. Right is shadcn/ui’s default look, recreated here with the same sizes and colours: not the real package.',
      'Site.Live.Button.Title': 'Button',
      'Site.Live.Button.Save.Action': 'Save',
      'Site.Live.Button.Copy.Action': 'Copy',
      'Site.Live.Button.Edit.Action': 'Edit',
      'Site.Live.Button.Delete.Action': 'Delete',
      'Site.Live.TextField.Title': 'Text field',
      'Site.Live.TextField.Label': 'Project name',
      'Site.Live.TextField.Placeholder': 'Roof repair',
      'Site.Live.Menu.Title': 'Menu',
      'Site.Live.Menu.Action': 'Actions',
      'Site.Live.Menu.Edit.Label': 'Edit',
      'Site.Live.Menu.Duplicate.Label': 'Duplicate',
      'Site.Live.Menu.Delete.Label': 'Delete',
      'Site.Live.Popup.Title': 'Popup',
      'Site.Live.Popup.Open.Action': 'Open dialog',
      'Site.Live.Dialog.Label': 'Delete project',
      'Site.Live.Dialog.Title': 'Delete project?',
      'Site.Live.Dialog.Description': 'This cannot be undone.',
      'Site.Live.Dialog.Cancel.Action': 'Cancel',
      'Site.Live.Dialog.Delete.Action': 'Delete',
      'Site.Live.Slider.Title': 'Slider',
      'Site.Live.Slider.Label': 'Volume',
      'Site.Live.Slider.Value.Label': 'Volume: {v} %',
    },
  ),
);

export type LiveKey = keyof typeof liveMessages.fr;

export const { useT: useLiveT } = createI18n(liveMessages);
