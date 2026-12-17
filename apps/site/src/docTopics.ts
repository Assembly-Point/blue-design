/**
 * docTopics.ts: the wiki and developer doc topics, with their short bilingual text.
 *
 * Context: each topic has a page at /wiki/<slug> or /docs/<slug>. The text lives here, not in
 * i18n.ts, because it is long. French is written first, English keeps the same paragraph count.
 * Gotcha: a topic must never link to a page that does not exist; docTopics.test.ts checks that
 * every topic has a route in scripts/routes.mjs.
 */

export type Lang = 'fr' | 'en';
export type Bilingual = Record<Lang, string>;

export interface DocTopic {
  slug: string;
  group: 'wiki' | 'docs';
  title: Bilingual;
  summary: Bilingual;
  body: Record<Lang, string[]>;
}

export const WIKI_TOPICS: DocTopic[] = [
  {
    slug: 'elements',
    group: 'wiki',
    title: { fr: 'Éléments', en: 'Elements' },
    summary: {
      fr: 'Le cercle, le carré, le triangle, le texte et l’icône : les blocs de base.',
      en: 'Circle, square, triangle, text and icon: the building blocks.',
    },
    body: {
      fr: [
        'Un élément est la plus petite forme du système. Il y en a cinq : le cercle (le point), le carré (le cadre), le triangle (la direction), le texte et l’icône.',
        'Chaque composant se construit avec ces éléments. Un bouton est un carré avec du texte et, presque toujours, une icône. Ne dessinez pas une forme nouvelle quand un élément suffit.',
      ],
      en: [
        'An element is the smallest shape in the system. There are five: the circle (the point), the square (the frame), the triangle (the direction), text and the icon.',
        'Every component is built from these elements. A button is a square with text and, nearly always, an icon. Do not draw a new shape when an element does the job.',
      ],
    },
  },
  {
    slug: 'components',
    group: 'wiki',
    title: { fr: 'Composants', en: 'Components' },
    summary: {
      fr: 'Boutons, menus, champs et fenêtres, et comment les utiliser.',
      en: 'Buttons, menus, inputs and popups, and how to use them.',
    },
    body: {
      fr: [
        'Un composant est un ensemble d’éléments qui fait une tâche : un bouton, un menu déroulant, un champ, une fenêtre. Chaque composant existe en plusieurs variantes.',
        'Chaque bouton a une icône. L’action principale est toujours à droite dans une fenêtre, et le bouton de fermeture est loin du bord droit. Les menus contextuels s’ouvrent au clic droit.',
      ],
      en: [
        'A component is a set of elements that does one job: a button, a dropdown menu, an input, a popup. Each component ships in several variants.',
        'Every button has an icon. In a popup, the primary action sits on the right and the close button sits far from the right edge. Context menus open on right-click.',
      ],
    },
  },
  {
    slug: 'systems',
    group: 'wiki',
    title: { fr: 'Systèmes', en: 'Systems' },
    summary: {
      fr: 'Les règles qui s’appliquent à tous les composants : mouvement, son, espace.',
      en: 'The rules that apply to every component: motion, sound, spacing.',
    },
    body: {
      fr: [
        'Un système est une règle partagée par tous les composants : le mouvement, le son, la couleur ou l’espace entre les éléments. Il se règle une fois et profite partout.',
        'Les systèmes respectent les préférences de l’utilisateur : mouvement réduit, mode économie d’énergie, thème clair ou sombre. Consultez la page Systèmes pour la liste complète.',
      ],
      en: [
        'A system is a rule shared by every component: motion, sound, colour or the space between elements. Set it once and it applies everywhere.',
        'Systems respect the user’s choices: reduced motion, economy mode, light or dark theme. See the Systems page for the full list.',
      ],
    },
  },
  {
    slug: 'themes',
    group: 'wiki',
    title: { fr: 'Thèmes et langue', en: 'Themes and language' },
    summary: {
      fr: 'Clair, sombre, habillages, filtre jaune, français et anglais.',
      en: 'Light, dark, skins, the yellow filter, French and English.',
    },
    body: {
      fr: [
        'Les couleurs viennent des jetons de thème, donc elles suivent le mode clair, le mode sombre et l’habillage choisi. Le filtre jaune réduit la lumière bleue sans changer la mise en page.',
        'L’interface est en français d’abord, avec l’anglais en second. Le choix de langue est dans l’en-tête et il reste en mémoire.',
      ],
      en: [
        'Colours come from theme tokens, so they follow light mode, dark mode and the skin you pick. The yellow filter cuts blue light without changing the layout.',
        'The interface is in French first, with English second. The language choice sits in the header and is remembered.',
      ],
    },
  },
];

export const DEV_TOPICS: DocTopic[] = [
  {
    slug: 'tokens',
    group: 'docs',
    title: { fr: 'Jetons de design', en: 'Design tokens' },
    summary: {
      fr: 'Les variables CSS --ap-* : couleurs, espaces et formes.',
      en: 'The --ap-* CSS variables: colours, spacing and shape.',
    },
    body: {
      fr: [
        'Les jetons sont des variables CSS qui commencent par --ap-, par exemple --ap-accent pour la couleur d’accent. Ils sont définis dans la feuille de thème de @apds/ui, avec une valeur claire et une valeur sombre.',
        'Ne codez jamais une couleur en dur dans un composant. Lisez le jeton, pour que le thème, l’habillage et le filtre jaune fonctionnent partout.',
      ],
      en: [
        'Tokens are CSS variables that start with --ap-, for example --ap-accent for the accent colour. They are defined in the @apds/ui theme stylesheet, with a light and a dark value.',
        'Never hard-code a colour in a component. Read the token, so the theme, the skin and the yellow filter work everywhere.',
      ],
    },
  },
  {
    slug: 'architecture',
    group: 'docs',
    title: { fr: 'Architecture', en: 'Architecture' },
    summary: {
      fr: 'Les couches, le flux de données, le stockage et la synchronisation.',
      en: 'Layers, data flow, storage and sync.',
    },
    body: {
      fr: [
        'Le dépôt contient les paquets (packages/ui pour les composants et les jetons, packages/i18n pour les langues), les applications (apps/site pour le wiki, apps/demo pour la démonstration) et worker/ pour l’API.',
        'Les données serveur passent par TanStack Query, l’état client par Zustand. Les écritures sont optimistes, et le stockage local permet de travailler hors ligne.',
      ],
      en: [
        'The repo holds packages (packages/ui for components and tokens, packages/i18n for languages), apps (apps/site for the wiki, apps/demo for the demo) and worker/ for the API.',
        'Server data goes through TanStack Query and client state through Zustand. Writes are optimistic, and local storage lets the app work offline.',
      ],
    },
  },
  {
    slug: 'api',
    group: 'docs',
    title: { fr: 'API', en: 'API' },
    summary: {
      fr: 'Guide de l’API du Worker, à côté de la référence générée.',
      en: 'A human guide to the Worker API, next to the generated reference.',
    },
    body: {
      fr: [
        'L’API vit sous /design/api. Elle valide chaque requête avec Zod, et sa description OpenAPI est servie par Scalar.',
        'La référence interactive est à /design/api/docs. Essayez les requêtes là-bas plutôt que dans le code.',
      ],
      en: [
        'The API lives under /design/api. It validates every request with Zod, and its OpenAPI description is served by Scalar.',
        'The interactive reference is at /design/api/docs. Try requests there rather than in code.',
      ],
    },
  },
  {
    slug: 'contributing',
    group: 'docs',
    title: { fr: 'Contribuer', en: 'Contributing' },
    summary: {
      fr: 'Comment lancer, tester et livrer les paquets.',
      en: 'How to run, test and ship the packages.',
    },
    body: {
      fr: [
        'Lancez npm run check avant de livrer : il vérifie le typage, le lint et les tests. Les tests de logique vivent à côté du code qu’ils testent.',
        'Livrez sur main par petits commits. Chaque changement visible reçoit une ligne dans CHANGELOG.md, en français d’abord.',
      ],
      en: [
        'Run npm run check before you ship: it checks types, lint and tests. Logic tests live next to the code they test.',
        'Ship to main in small commits. Each visible change gets one line in CHANGELOG.md, French first.',
      ],
    },
  },
];

export const ALL_TOPICS: DocTopic[] = [...WIKI_TOPICS, ...DEV_TOPICS];

/** The URL path of a topic page, relative to the app base (/design). */
export function topicPath(t: DocTopic): string {
  return `${t.group}/${t.slug}`;
}
