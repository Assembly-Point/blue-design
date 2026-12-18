import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** Strings of the design lens button and its panel (LensButton.tsx). French is the source. */
export const lensMessages = registerCatalog(
  'site.lens',
  defineMessages(
    {
      'Site.Lens.Button.Label': 'Loupe du design',
      'Site.Lens.Button.Tooltip':
        'Afficher quel composant dessine chaque partie de la page (touche X)',
      'Site.Lens.Panel.Title': 'Composants sur cette page',
      'Site.Lens.Panel.Open.Label': 'Liste des composants : {count}',
      'Site.Lens.Panel.Close.Label': 'Fermer la liste',
      'Site.Lens.Panel.Count': '{components} composants, {frames} cadres',
      'Site.Lens.Panel.Docs.Label': 'Voir la documentation de {name}',
      'Site.Lens.Panel.Empty': 'Aucun composant du système sur cette page.',
      'Site.Lens.Panel.Times': '× {count}',
    },
    {
      'Site.Lens.Button.Label': 'Design lens',
      'Site.Lens.Button.Tooltip': 'Show which component draws each part of the page (key X)',
      'Site.Lens.Panel.Title': 'Components on this page',
      'Site.Lens.Panel.Open.Label': 'Component list: {count}',
      'Site.Lens.Panel.Close.Label': 'Close the list',
      'Site.Lens.Panel.Count': '{components} components, {frames} frames',
      'Site.Lens.Panel.Docs.Label': 'Read the documentation of {name}',
      'Site.Lens.Panel.Empty': 'No design-system component on this page.',
      'Site.Lens.Panel.Times': '× {count}',
    },
  ),
);

export const { useT: useLensT } = createI18n(lensMessages);
