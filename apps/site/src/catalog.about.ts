import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/** The farm story, the team and the credits of the About pages. French is the source. */
export const aboutMessages = registerCatalog(
  'site.about',
  defineMessages(
    {
      'Site.About.Story.Title': 'La ferme',
      'Site.About.Story.Text':
        'La Ferme Bleuet cultive le bleuet à Saint-Félicien, au Lac-Saint-Jean, depuis 1987. Quatorze hectares, six variétés, des tartes en fin de saison et un tableur qui avait fini par se prendre pour un système. Bleuet est né le jour où il a fallu le remplacer.',
      'Site.About.Product.Title': 'L’outil',
      'Site.About.Product.Text':
        'Bleuet suit les champs, les cueillettes, les tâches, les fournées de tartes et les acheteurs. Il est bâti avec Blue Design, le système de design que ce site présente : chaque composant que vous voyez travaille vraiment ici, et la lentille de design le montre.',
      'Site.About.Team.Title': 'L’équipe',
      'Site.About.Team.Text': 'Cinq personnes, dont une à quatre pattes.',
      'Site.About.Team.Gilles.Role': 'Propriétaire, cueillette et machinerie',
      'Site.About.Team.Marie-Ève.Role': 'Tartes, ventes et abeilles',
      'Site.About.Team.Noor.Role': 'Irrigation, sol et chiffres',
      'Site.About.Team.Wren.Role': 'Dépistage des ravageurs et du sol',
      'Site.About.Team.Biscuit.Role': 'Responsable de l’assurance qualité',
      'Site.About.Team.Biscuit.Note':
        'Golden retriever, 4 ans. Goûte une baie de chaque lot avant l’expédition (dogfooding, littéralement).',
      'Site.About.Credits.Farm.Title': 'Sur la ferme',
      'Site.About.Credits.Farm.Thanks':
        'Merci aux cueilleurs de l’été, aux abeilles louées chaque printemps et au Lac, qui garde le gel loin de la Pointe Nord.',
    },
    {
      'Site.About.Story.Title': 'The farm',
      'Site.About.Story.Text':
        'Ferme Bleuet has grown blueberries in Saint-Félicien, Lac-Saint-Jean, since 1987. Fourteen hectares, six varieties, pies at the end of the season, and a spreadsheet that had started to think it was a system. Bleuet was born the day it had to be replaced.',
      'Site.About.Product.Title': 'The tool',
      'Site.About.Product.Text':
        'Bleuet tracks fields, picking, tasks, pie batches and buyers. It is built with Blue Design, the design system this site presents: every component you see is doing real work here, and the design lens shows it.',
      'Site.About.Team.Title': 'The team',
      'Site.About.Team.Text': 'Five people, one of them on four legs.',
      'Site.About.Team.Gilles.Role': 'Owner, picking and machinery',
      'Site.About.Team.Marie-Ève.Role': 'Pies, sales and bees',
      'Site.About.Team.Noor.Role': 'Irrigation, soil and numbers',
      'Site.About.Team.Wren.Role': 'Pest and soil scouting',
      'Site.About.Team.Biscuit.Role': 'Head of quality assurance',
      'Site.About.Team.Biscuit.Note':
        'Golden retriever, 4. Tastes one berry from every batch before it ships (dogfooding, literally).',
      'Site.About.Credits.Farm.Title': 'On the farm',
      'Site.About.Credits.Farm.Thanks':
        'Thanks to the summer pickers, to the bees we rent every spring, and to the Lake, which keeps the frost away from Pointe Nord.',
    },
  ),
);

export const { useT: useAboutT } = createI18n(aboutMessages);
