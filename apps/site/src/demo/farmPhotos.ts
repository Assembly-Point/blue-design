/**
 * farmPhotos.ts: the harvest photo album, eight blueberry illustrations served from apps/site/public/farm.
 *
 * Where it lives: apps/site/src/demo. Read by the Lightbox page, the Image viewer page and the leaf scanner.
 * Problem: a viewer with grey squares does not prove anything. Real pictures, in the farm's own world, do.
 * What it gives you: PHOTOS (file, alt text and caption in both languages) and photoUrl(file).
 * Gotcha: the files are SVG, so they stay sharp at any zoom. The base path comes from Vite so the album
 * works under /design/ and in tests.
 */
import type { Text } from '../farm/domain';

export interface FarmPhoto {
  id: string;
  file: string;
  alt: Text;
  caption: Text;
}

export const photoUrl = (file: string): string => `${import.meta.env.BASE_URL}farm/${file}`;

const P = (id: string, alt: Text, caption: Text): FarmPhoto => ({
  id,
  file: `${id}.svg`,
  alt,
  caption,
});

export const PHOTOS: FarmPhoto[] = [
  P(
    'berries',
    {
      fr: 'Une branche de bleuetier avec des baies vertes, rosées et bleues',
      en: 'A blueberry branch with green, pink and blue berries',
    },
    {
      fr: 'Les premières baies mûres du Champ du Ruisseau',
      en: 'First ripe berries at Champ du Ruisseau',
    },
  ),
  P(
    'bush',
    { fr: 'Un bleuetier chargé de baies', en: 'A bush loaded with berries' },
    { fr: 'Un Bluecrop en pleine cueillette', en: 'A Bluecrop in full picking season' },
  ),
  P(
    'field',
    { fr: 'Le domaine vu d’en haut, avec la grange', en: 'The farm from above, with the barn' },
    {
      fr: 'Les rangs vus du ciel, la grange en bas à droite',
      en: 'The rows from the sky, barn at the bottom right',
    },
  ),
  P(
    'bee',
    { fr: 'Une abeille sur une fleur de bleuetier', en: 'A bee on a blueberry blossom' },
    {
      fr: 'Une des 30 ruches louées, floraison de mai',
      en: 'One of the 30 rented hives, May bloom',
    },
  ),
  P(
    'leaf',
    { fr: 'Une feuille avec des taches brunes', en: 'A leaf with brown spots' },
    {
      fr: 'Feuille de la Butte à Gilles, passée au scanneur',
      en: 'Butte à Gilles leaf, run through the scanner',
    },
  ),
  P(
    'crate',
    { fr: 'Une caisse en bois pleine de bleuets', en: 'A wooden crate full of blueberries' },
    { fr: 'Caisse de 5 kg prête pour la coop', en: '5 kg crate ready for the co-op' },
  ),
  P(
    'pie',
    {
      fr: 'Une tarte aux bleuets à croisillons vue de dessus',
      en: 'A lattice blueberry pie seen from above',
    },
    { fr: 'Tarte à croisillons, fournée 12', en: 'Lattice-top pie, batch 12' },
  ),
  P(
    'biscuit',
    {
      fr: 'Biscuit, un golden retriever, avec un bleuet sur le nez',
      en: 'Biscuit, a golden retriever, with a blueberry on his nose',
    },
    {
      fr: 'Biscuit, responsable assurance qualité, goûte le lot 12',
      en: 'Biscuit, head of QA, tasting batch 12',
    },
  ),
];
