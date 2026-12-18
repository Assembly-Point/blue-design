import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** Purpose, contents, sample team cards and sample-data note of the About pages. French is the source. */
export const aboutMessages = registerCatalog(
  'site.about',
  defineMessages(
    {
      'Site.About.Story.Title': 'Pourquoi Blue Design',
      'Site.About.Story.Text':
        'Blue Design est le système de design de toutes les applications Assembly Point. Il existe pour que chaque application ait les mêmes jetons, les mêmes états et les mêmes gestes, en clair comme en sombre, sur mobile comme sur ordinateur, en français comme en anglais.',
      'Site.About.Product.Title': 'Ce que contient le système',
      'Site.About.Product.Text':
        'Des éléments, des composants, des jetons, des thèmes, un wiki et un éditeur visuel. Ce site est bâti avec Blue Design : chaque composant que vous voyez travaille vraiment ici, et la lentille de design le nomme. Les données des écrans sont fictives (une bleuetière).',
      'Site.About.Team.Title': 'Fiches de profil',
      'Site.About.Team.Text':
        'Exemple de cartes d’équipe. Les personnes et leurs rôles sont fictifs (une bleuetière).',
      'Site.About.Team.Gilles.Role': 'Propriétaire, cueillette et machinerie',
      'Site.About.Team.Marie-Ève.Role': 'Tartes, ventes et abeilles',
      'Site.About.Team.Noor.Role': 'Irrigation, sol et chiffres',
      'Site.About.Team.Wren.Role': 'Dépistage des ravageurs et du sol',
      'Site.About.Team.Biscuit.Role': 'Responsable de l’assurance qualité',
      'Site.About.Team.Biscuit.Note':
        'Golden retriever, 4 ans. Goûte une baie de chaque lot avant l’expédition (dogfooding, littéralement).',
      'Site.About.Credits.Farm.Title': 'Données fictives',
      'Site.About.Credits.Farm.Thanks':
        'Les noms, les rôles et les lieux des exemples sont inventés. Aucune donnée réelle n’est utilisée.',
    },
    {
      'Site.About.Story.Title': 'Why Blue Design',
      'Site.About.Story.Text':
        'Blue Design is the design system behind every Assembly Point app. It exists so that every app shares the same tokens, states and gestures, in light and dark, on mobile and desktop, in French and English.',
      'Site.About.Product.Title': 'What the system contains',
      'Site.About.Product.Text':
        'Elements, components, tokens, themes, a wiki and a visual editor. This site is built with Blue Design: every component you see does real work here, and the design lens names it. The data in the screens is fictional (a blueberry farm).',
      'Site.About.Team.Title': 'Profile cards',
      'Site.About.Team.Text':
        'Sample team cards. The people and their roles are fictional (a blueberry farm).',
      'Site.About.Team.Gilles.Role': 'Owner, picking and machinery',
      'Site.About.Team.Marie-Ève.Role': 'Pies, sales and bees',
      'Site.About.Team.Noor.Role': 'Irrigation, soil and numbers',
      'Site.About.Team.Wren.Role': 'Pest and soil scouting',
      'Site.About.Team.Biscuit.Role': 'Head of quality assurance',
      'Site.About.Team.Biscuit.Note':
        'Golden retriever, 4. Tastes one berry from every batch before it ships (dogfooding, literally).',
      'Site.About.Credits.Farm.Title': 'Fictional data',
      'Site.About.Credits.Farm.Thanks':
        'The names, roles and places in the examples are made up. No real data is used.',
    },
  ),
);

export const { useT: useAboutT } = createI18n(aboutMessages);
