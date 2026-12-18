/**
 * specFarm.tsx: the sample data (a blueberry farm) shown in the starter elements of the spec catalogue.
 *
 * Where it lives: apps/site/src/gallery, read by SpecCatalog.tsx on the Elements page.
 * Problem: the spec variants render with placeholder text ("Button", "Label"); the page must show realistic
 * sample data instead, without touching packages/specs.
 * What it does: per spec id, the props that replace the placeholder words, the children for container
 * elements, a caption of the sample data, and the sample screen that uses the element.
 */
import type { ReactNode } from 'react';
import type { Text } from '../farm/domain';
import { BERRY_SVG } from './berry';

export interface SpecFarm {
  /** Props merged over each variant's own props. */
  props: (x: (fr: string, en: string) => string) => Record<string, unknown>;
  /** Content of container elements, one string per child. */
  children?: (x: (fr: string, en: string) => string) => ReactNode;
  where: Text;
  app: string;
}

const line = (children: string[]) =>
  children.map((c) => (
    <span key={c} className="rounded-blue-design-sm border border-line bg-bg px-2 py-1 text-sm">
      {c}
    </span>
  ));

export const SPEC_FARM: Record<string, SpecFarm> = {
  box: {
    props: () => ({}),
    children: (x) => (
      <p className="m-0">
        {x('Champ du Ruisseau : 3,2 ha, Bluecrop.', 'Champ du Ruisseau: 3.2 ha, Bluecrop.')}
      </p>
    ),
    where: {
      fr: 'Une carte de champ sur le tableau de bord.',
      en: 'A field card on the dashboard.',
    },
    app: '/',
  },
  text: {
    props: (x) => ({
      text: x('Bleuet Duke, 11 brix, mûr tôt.', 'Duke blueberry, 11 brix, ripens early.'),
    }),
    where: {
      fr: 'Un nom de variété et une note de champ.',
      en: 'A variety name and a field note.',
    },
    app: '/app/journal',
  },
  button: {
    props: (x) => ({ label: x('Arroser les buissons', 'Water the bushes') }),
    where: { fr: 'Une action : arroser les buissons.', en: 'An action: water the bushes.' },
    app: '/app/operations',
  },
  input: {
    props: (x) => ({ label: x('pH du sol', 'Soil pH'), placeholder: x('ex. 4,8', 'e.g. 4.8') }),
    where: { fr: 'Une mesure saisie au champ.', en: 'A measurement typed in the field.' },
    app: '/app/devices',
  },
  image: {
    props: (x) => ({ src: BERRY_SVG, alt: x('Trois bleuets mûrs', 'Three ripe blueberries') }),
    where: { fr: 'Une photo de lot avant l’expédition.', en: 'A batch photo before shipping.' },
    app: '/app/grading',
  },
  stack: {
    props: () => ({}),
    children: (x) => line([x('Duke', 'Duke'), x('Bluecrop', 'Bluecrop'), x('Liberty', 'Liberty')]),
    where: {
      fr: 'Les variétés d’un champ, en ligne ou en colonne.',
      en: 'A field’s varieties, in a row or a column.',
    },
    app: '/app/kitchen',
  },
  grid: {
    props: () => ({}),
    children: (x) =>
      line([
        x('Rang 1', 'Row 1'),
        x('Rang 2', 'Row 2'),
        x('Rang 3', 'Row 3'),
        x('Rang 4', 'Row 4'),
      ]),
    where: { fr: 'Les rangs d’un champ sur une grille.', en: 'A field’s rows on a grid.' },
    app: '/app/kitchen',
  },
  icon: {
    props: (x) => ({ name: 'heart', label: x('J’aime cette baie', 'I like this berry') }),
    where: {
      fr: 'Une action ou un état : cueillir, aimer, surveiller.',
      en: 'An action or a state: pick, like, watch.',
    },
    app: '/app/operations',
  },
  circle: {
    props: () => ({}),
    where: {
      fr: 'Un état en couleur, du vert au bleu (ici, la maturité d’un champ).',
      en: 'A state shown in colour, green to blue (here, a field’s ripeness).',
    },
    app: '/',
  },
  square: {
    props: () => ({}),
    where: {
      fr: 'Un bloc de contenu sur la carte (ici, une caisse).',
      en: 'A content block on the map (here, a crate).',
    },
    app: '/app/orchard',
  },
  triangle: {
    props: () => ({}),
    where: {
      fr: 'Un marqueur d’alerte (ici, un gel annoncé).',
      en: 'An alert marker (here, a frost warning).',
    },
    app: '/',
  },
};
