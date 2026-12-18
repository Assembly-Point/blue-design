/**
 * specFarm.tsx: the farm's own words for the starter elements of the spec catalogue.
 *
 * Where it lives: apps/site/src/gallery, read by SpecCatalog.tsx on the Elements page.
 * Problem: the spec variants render with placeholder text ("Button", "Label"); the page must show a real
 * Bleuet screen instead, without touching packages/specs.
 * What it does: per spec id, the props that replace the placeholder words, the children for container
 * elements, a line about where the element works in the tool, and the app page that shows it.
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
      fr: 'La carte d’un champ sur le tableau de bord.',
      en: 'A field card on the dashboard.',
    },
    app: '/',
  },
  text: {
    props: (x) => ({
      text: x('Bleuet Duke, 11 brix, mûr tôt.', 'Duke blueberry, 11 brix, ripens early.'),
    }),
    where: {
      fr: 'Les noms de variétés et les notes de champ.',
      en: 'Variety names and field notes.',
    },
    app: '/app/journal',
  },
  button: {
    props: (x) => ({ label: x('Arroser les buissons', 'Water the bushes') }),
    where: { fr: 'Chaque geste de la ferme.', en: 'Every farm gesture.' },
    app: '/app/operations',
  },
  input: {
    props: (x) => ({ label: x('pH du sol', 'Soil pH'), placeholder: x('ex. 4,8', 'e.g. 4.8') }),
    where: { fr: 'Les mesures notées au champ.', en: 'Measurements noted in the field.' },
    app: '/app/devices',
  },
  image: {
    props: (x) => ({ src: BERRY_SVG, alt: x('Trois bleuets mûrs', 'Three ripe blueberries') }),
    where: { fr: 'Les photos du lot avant l’expédition.', en: 'The batch photos before shipping.' },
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
    props: (x) => ({ name: 'heart', label: x('On aime nos baies', 'We love our berries') }),
    where: {
      fr: 'Les gestes et les états : cueillir, aimer, surveiller.',
      en: 'Gestures and states: pick, love, watch.',
    },
    app: '/app/operations',
  },
  circle: {
    props: () => ({}),
    where: {
      fr: 'Une baie, du vert au bleu : la maturité d’un champ.',
      en: 'A berry, green to blue: a field’s ripeness.',
    },
    app: '/',
  },
  square: {
    props: () => ({}),
    where: { fr: 'Une caisse de bleuets sur la carte.', en: 'A crate of blueberries on the map.' },
    app: '/app/orchard',
  },
  triangle: {
    props: () => ({}),
    where: { fr: 'Le marqueur d’un gel qui s’en vient.', en: 'The marker of a frost on its way.' },
    app: '/',
  },
};
