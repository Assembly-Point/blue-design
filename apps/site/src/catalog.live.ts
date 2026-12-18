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
      'Site.Live.Button.Save.Action': 'Arroser les buissons',
      'Site.Live.Button.Copy.Action': 'Noter la météo',
      'Site.Live.Button.Edit.Action': 'Sauter la rangée 4',
      'Site.Live.Button.Delete.Action': 'Arracher le plant',
      'Site.Live.TextField.Title': 'Champ de texte',
      'Site.Live.TextField.Label': 'Nom du champ',
      'Site.Live.TextField.Placeholder': 'Champ du Ruisseau',
      'Site.Live.Menu.Title': 'Menu',
      'Site.Live.Menu.Action': 'Actions du champ',
      'Site.Live.Menu.Edit.Label': 'Modifier la fiche',
      'Site.Live.Menu.Duplicate.Label': 'Dupliquer le champ',
      'Site.Live.Menu.Delete.Label': 'Arracher le champ',
      'Site.Live.Popup.Title': 'Fenêtre',
      'Site.Live.Popup.Open.Action': 'Cueillir le champ 3',
      'Site.Live.Dialog.Label': 'Cueillir le champ 3',
      'Site.Live.Dialog.Title': 'Cueillir le champ 3 maintenant?',
      'Site.Live.Dialog.Description':
        '2 400 buissons sont prêts. L’équipe de Gilles attend votre signal.',
      'Site.Live.Dialog.Cancel.Action': 'Pas encore',
      'Site.Live.Dialog.Delete.Action': 'Cueillir',
      'Site.Live.Slider.Title': 'Curseur',
      'Site.Live.Slider.Label': 'Irrigation',
      'Site.Live.Slider.Value.Label': 'Irrigation : {v} %',
    },
    {
      'Site.Live.Intro.Title': 'Side by side, live',
      'Site.Live.Intro.Description':
        'Left is the real Blue Design component. Right is shadcn/ui’s default look, recreated here with the same sizes and colours: not the real package.',
      'Site.Live.Button.Title': 'Button',
      'Site.Live.Button.Save.Action': 'Water the bushes',
      'Site.Live.Button.Copy.Action': 'Log the weather',
      'Site.Live.Button.Edit.Action': 'Skip row 4',
      'Site.Live.Button.Delete.Action': 'Pull the bush',
      'Site.Live.TextField.Title': 'Text field',
      'Site.Live.TextField.Label': 'Field name',
      'Site.Live.TextField.Placeholder': 'Champ du Ruisseau',
      'Site.Live.Menu.Title': 'Menu',
      'Site.Live.Menu.Action': 'Field actions',
      'Site.Live.Menu.Edit.Label': 'Edit the card',
      'Site.Live.Menu.Duplicate.Label': 'Duplicate the field',
      'Site.Live.Menu.Delete.Label': 'Pull out the field',
      'Site.Live.Popup.Title': 'Popup',
      'Site.Live.Popup.Open.Action': 'Harvest field 3',
      'Site.Live.Dialog.Label': 'Harvest field 3',
      'Site.Live.Dialog.Title': 'Harvest field 3 now?',
      'Site.Live.Dialog.Description':
        '2,400 bushes are ready. Gilles’s crew is waiting for your signal.',
      'Site.Live.Dialog.Cancel.Action': 'Not yet',
      'Site.Live.Dialog.Delete.Action': 'Harvest',
      'Site.Live.Slider.Title': 'Slider',
      'Site.Live.Slider.Label': 'Irrigation',
      'Site.Live.Slider.Value.Label': 'Irrigation: {v} %',
    },
  ),
);

export type LiveKey = keyof typeof liveMessages.fr;

export const { useT: useLiveT } = createI18n(liveMessages);
