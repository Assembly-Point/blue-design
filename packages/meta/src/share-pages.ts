/**
 * share-pages.ts: the link-preview metadata of every public page, worked out from its route.
 *
 * Where it lives: packages/meta. scripts/share-pages.mjs runs it at build time so each static page gets its own
 * og: and twitter: tags, its own 1200 x 630 card and its own web manifest link, and ShareCardDemo shows the same tags on the demo page.
 *
 * What it gives you: pageMeta(base, route, lang) returns the MetaInput for one page (title, description, url,
 * image, locale, manifest). Every route in scripts/routes.mjs has hand-written copy in PAGE_COPY, in both languages;
 * a route missing from the list falls back to a title built from its name, so every route still has complete tags.
 * shareSlug(route) names the card file, and webManifest(base) writes the manifest for an app base.
 *
 * Worth knowing: the site's locale is fr_CA (the French is written first) with en_CA as the alternate. Titles are
 * unique per route, so no two pages share a card; a test in route-meta.test.ts checks that.
 */
import { ICON_COLORS, ICON_URLS, MS_TILE_COLOR } from './icons.js';
import type { MetaInput } from './schema.js';

export const SITE_ORIGIN = 'https://alderoberge.com';
export const SHARE_APP = 'Blue Design';

export type ShareLang = 'fr' | 'en';
type Text = Record<ShareLang, string>;

const LOCALE: Record<ShareLang, string> = { fr: 'fr_CA', en: 'en_CA' };
const THEME_COLOR = '#0d1117';

/** The Québec French uses a non-breaking space before the colon. */
const SITE_DESCRIPTION: Text = {
  fr: 'Blue Design : composants, systèmes et outils pour toutes les applications.',
  en: 'Blue Design: components, systems and tools for every app.',
};

interface PageCopy {
  title: Text;
  description: Text;
}

const page = (titleFr: string, titleEn: string, descFr: string, descEn: string): PageCopy => ({
  title: { fr: titleFr, en: titleEn },
  description: { fr: descFr, en: descEn },
});

/** Hand-written copy for every route in scripts/routes.mjs. Titles are unique, so each page gets its own card. */
const PAGE_COPY: Record<string, PageCopy> = {
  '': page('Blue Design', 'Blue Design', SITE_DESCRIPTION.fr, SITE_DESCRIPTION.en),
  elements: page(
    'Éléments',
    'Elements',
    'Les formes de base de l’Blue Design : cercle, carré, triangle, texte et icône.',
    'The basic shapes of Blue Design: circle, square, triangle, text and icon.',
  ),
  components: page(
    'Composants',
    'Components',
    'Les composants vivants de l’Blue Design, prêts à copier dans chaque application.',
    'Live Blue Design components, ready to copy into every app.',
  ),
  particles: page(
    'Particules',
    'Particles',
    'Les particules de l’Blue Design, en direct, avec leur réglage de qualité.',
    'Blue Design particles, live, with their quality setting.',
  ),
  onboarding: page(
    'Accueil',
    'Onboarding',
    'La première visite de l’Blue Design, pas à pas.',
    'The first Blue Design visit, step by step.',
  ),
  'onboarding/theme': page(
    'Accueil · Thème',
    'Onboarding theme',
    'Choisir le thème de l’Blue Design dès la première visite.',
    'Choose the Blue Design theme on the first visit.',
  ),
  'onboarding/tour': page(
    'Accueil · Visite',
    'Onboarding tour',
    'La visite guidée de l’Blue Design, en quelques écrans.',
    'The Blue Design guided tour, in a few screens.',
  ),
  automations: page(
    'Automatisations',
    'Automations',
    'Les règles qui agissent à la place de l’utilisateur, sur demande.',
    'Rules that act for the user, on request.',
  ),
  audio: page(
    'Audio',
    'Audio',
    'Les sons, la voix et le retour sonore de l’Blue Design.',
    'Blue Design sounds, voice and audio feedback.',
  ),
  'audio/microphone': page(
    'Microphone',
    'Microphone',
    'Le microphone et la reconnaissance vocale dans l’Blue Design.',
    'Microphone and speech recognition in Blue Design.',
  ),
  roadmap: page(
    'Feuille de route',
    'Roadmap',
    'Ce qui est fait, ce qui vient et ce qui reste à construire dans l’Blue Design.',
    'What is done, what is next and what is still to build in Blue Design.',
  ),
  status: page(
    'État',
    'Status',
    'L’état des services et des applications de l’Blue Design.',
    'The status of Blue Design services and apps.',
  ),
  tests: page(
    'Tests',
    'Tests',
    'Les résultats des tests de l’Blue Design, à jour.',
    'Blue Design test results, kept up to date.',
  ),
  urls: page(
    'Adresses',
    'URL structure',
    'L’arbre des adresses que suit chaque application de l’Blue Design.',
    'The URL tree every Blue Design app follows.',
  ),
  comparisons: page(
    'Comparaisons',
    'Comparisons',
    'Comment l’Blue Design se compare aux autres systèmes de design.',
    'How Blue Design compares with other design systems.',
  ),
  history: page(
    'Historique',
    'History',
    'Les changements de l’Blue Design, dans l’ordre où ils ont été faits.',
    'Blue Design changes, in the order they were made.',
  ),
  changelog: page(
    'Journal des changements',
    'Changelog',
    'Les nouveautés de Blue Design, version après version.',
    'What is new in Blue Design, release by release.',
  ),
  about: page(
    'À propos',
    'About',
    'Ce qu’est l’Blue Design, qui le fait et comment.',
    'What Blue Design is, who makes it and how.',
  ),
  'about/credits': page(
    'Crédits',
    'Credits',
    'Les personnes et les outils derrière l’Blue Design.',
    'The people and tools behind Blue Design.',
  ),
  'about/brand': page(
    'Marque',
    'Brand',
    'Le logo, les couleurs et l’usage de la marque Blue Design.',
    'The Blue Design logo, colours and how to use the brand.',
  ),
  'about/licenses': page(
    'Licences',
    'Licences',
    'Les licences des bibliothèques que l’Blue Design utilise.',
    'The licences of the libraries Blue Design uses.',
  ),
  'about/developer': page(
    'Développeurs',
    'Developers',
    'Les outils pour les développeurs de l’Blue Design.',
    'Tools for Blue Design developers.',
  ),
  'settings/appearance': page(
    'Apparence',
    'Appearance settings',
    'Thème, couleurs, taille du texte et mode clair ou sombre.',
    'Theme, colours, text size and light or dark mode.',
  ),
  'settings/audio': page(
    'Réglages audio',
    'Audio settings',
    'Les réglages du son et de la voix.',
    'Sound and voice settings.',
  ),
  'settings/experimental': page(
    'Expérimental',
    'Experimental settings',
    'Les fonctions en essai, à activer au besoin.',
    'Features in trial, turned on as needed.',
  ),
  'settings/onboarding': page(
    'Réglages d’accueil',
    'Onboarding settings',
    'Revoir la visite guidée de l’Blue Design.',
    'Replay the Blue Design tour.',
  ),
  builder: page(
    'Constructeur',
    'Builder',
    'Composez des pages avec les composants de l’Blue Design, puis exportez du HTML autonome.',
    'Compose pages from Blue Design components, then export clean standalone HTML.',
  ),
  section: page(
    'Sections',
    'Sections',
    'Les sections de l’Blue Design, du design à l’aide.',
    'The Blue Design sections, from design to help.',
  ),
  'section/design': page(
    'Section · Design',
    'Section design',
    'Les pages de design de l’Blue Design.',
    'The design pages of Blue Design.',
  ),
  'section/layers': page(
    'Section · Couches',
    'Section layers',
    'Les couches de l’Blue Design : éléments, composants.',
    'The Blue Design layers: elements and components.',
  ),
  'section/audio': page(
    'Section · Audio',
    'Section audio',
    'Les pages audio de Blue Design : sons, voix et micro.',
    'The Blue Design audio pages: sounds, voice and microphone.',
  ),
  'section/reference': page(
    'Section · Référence',
    'Section reference',
    'Les pages de référence de l’Blue Design.',
    'The reference pages of Blue Design.',
  ),
  'section/project': page(
    'Section · Projet',
    'Section project',
    'Les pages du projet Blue Design : feuille de route, état, historique.',
    'The Blue Design project pages: roadmap, status, history.',
  ),
  'section/help': page(
    'Section · Aide',
    'Section help',
    'L’aide de l’Blue Design, pour commencer et pour dépanner.',
    'Blue Design help, to get started and to troubleshoot.',
  ),
  'section/settings': page(
    'Section · Réglages',
    'Section settings',
    'Les réglages de l’Blue Design : apparence, audio, accueil.',
    'Blue Design settings: appearance, audio, onboarding.',
  ),
  wiki: page(
    'Wiki',
    'Wiki',
    'Éléments, composants et thèmes de l’Blue Design.',
    'Elements, components and themes of the Blue Design.',
  ),
  'wiki/elements': page(
    'Wiki · Éléments',
    'Wiki elements',
    'Le guide des formes de base de l’Blue Design.',
    'The guide to the basic Blue Design shapes.',
  ),
  'wiki/components': page(
    'Wiki · Composants',
    'Wiki components',
    'Le guide des composants de l’Blue Design.',
    'The guide to Blue Design components.',
  ),
  'wiki/themes': page(
    'Wiki · Thèmes',
    'Wiki themes',
    'Le guide des thèmes visuels de l’Blue Design.',
    'The guide to Blue Design visual themes.',
  ),
  docs: page(
    'Documentation',
    'Docs',
    'Jetons, architecture, API et guide de contribution de l’Blue Design.',
    'Tokens, architecture, API and contribution guide for Blue Design.',
  ),
  'docs/tokens': page(
    'Jetons',
    'Tokens',
    'Les jetons de design de l’Blue Design : couleurs, espaces et typographie.',
    'Blue Design design tokens: colours, spacing and typography.',
  ),
  'docs/architecture': page(
    'Architecture',
    'Architecture',
    'Comment les paquets de l’Blue Design sont organisés.',
    'How the Blue Design packages are organised.',
  ),
  'docs/api': page(
    'API',
    'API',
    'L’interface de programmation de l’Blue Design et ses routes.',
    'The Blue Design programming interface and its routes.',
  ),
  'docs/contributing': page(
    'Contribuer',
    'Contributing',
    'Comment proposer un changement à l’Blue Design.',
    'How to propose a change to Blue Design.',
  ),
  blog: page(
    'Blogue',
    'Blog',
    'Notes de version, tutoriels et nouvelles de l’Blue Design.',
    'Release notes, how-tos and news from the Blue Design.',
  ),
  'blog/welcome': page(
    'Bienvenue',
    'Welcome',
    'Le premier billet du blogue de l’Blue Design.',
    'The first post on the Blue Design blog.',
  ),
  demo: page(
    'Démo',
    'Demo',
    'Chaque composant et chaque système de l’Blue Design, dans un seul banc d’essai en direct.',
    'Every component and system of Blue Design in one live test bed.',
  ),
  'demo/sync': page(
    'Démo · Synchro',
    'Demo sync',
    'Une liste qui fonctionne hors ligne et se synchronise au retour du réseau.',
    'A list that works offline and syncs when the network returns.',
  ),
  'demo/assistant': page(
    'Démo · Assistant',
    'Demo assistant',
    'Un assistant qui répond à la voix ou au clavier.',
    'An assistant that answers by voice or keyboard.',
  ),
  'demo/settings': page(
    'Démo · Réglages',
    'Demo settings',
    'Les réglages d’une application, prêts à l’emploi.',
    'Application settings, ready to use.',
  ),
  'demo/audio': page(
    'Démo · Audio',
    'Demo audio',
    'Les sons de l’Blue Design, à écouter et à essayer.',
    'Blue Design sounds, to listen to and try.',
  ),
  'demo/camera': page(
    'Démo · Caméra',
    'Demo camera',
    'La prise de photo et la lecture de la caméra dans le navigateur.',
    'Taking photos and reading the camera in the browser.',
  ),
  'demo/issues': page(
    'Démo · Tickets',
    'Demo issues',
    'Une liste de tickets avec filtres et recherche.',
    'A list of issues with filters and search.',
  ),
  'demo/data': page(
    'Démo · Données',
    'Demo data',
    'Des tableaux de données, triables et filtrables.',
    'Data tables that can be sorted and filtered.',
  ),
  'demo/github': page(
    'Démo · GitHub',
    'Demo GitHub',
    'Une vue des dépôts et des demandes de fusion.',
    'A view of repositories and pull requests.',
  ),
  'demo/gmail': page(
    'Démo · Courriel',
    'Demo mail',
    'Une boîte de courriels avec fils et étiquettes.',
    'A mail inbox with threads and labels.',
  ),
  'demo/sheets': page(
    'Démo · Feuilles',
    'Demo sheets',
    'Une feuille de calcul, avec cellules et formules.',
    'A spreadsheet, with cells and formulas.',
  ),
  'demo/docs': page(
    'Démo · Documents',
    'Demo docs',
    'Un éditeur de documents, avec titres et listes.',
    'A document editor, with headings and lists.',
  ),
  'demo/mini-unity': page(
    'Démo · Mini Unity',
    'Demo mini Unity',
    'La démo Mini Unity de l’Blue Design, en direct.',
    'The Blue Design Mini Unity demo, live.',
  ),
  'demo/3d': page(
    'Démo · 3D',
    'Demo 3D',
    'Une scène 3D en direct, avec son niveau de qualité.',
    'A live 3D scene, with its quality level.',
  ),
};

/** Route without slashes at either end: '' for the app root, 'wiki/elements' for a nested page. */
export function routeKey(route: string): string {
  return route.replace(/^\/+|\/+$/g, '');
}

/** Route name in Title Case, used for a route with no hand-written copy. */
function titleFromRoute(key: string): string {
  const last = key.split('/').pop() ?? key;
  return last
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function copyFor(key: string): PageCopy {
  const known = PAGE_COPY[key];
  if (known) return known;
  const name = titleFromRoute(key);
  return { title: { fr: name, en: name }, description: SITE_DESCRIPTION };
}

/** File-name slug of a page's card: 'home' for the root, 'wiki-elements' for wiki/elements. */
export function shareSlug(route: string): string {
  return routeKey(route).replace(/\//g, '-') || 'home';
}

/** Canonical URL of a page; the app root keeps its trailing slash, as the sitemap lists it without one. */
export function pageUrl(base: string, route: string): string {
  const key = routeKey(route);
  const root = `${SITE_ORIGIN}${base.replace(/\/+$/, '')}`;
  return key ? `${root}/${key}` : `${root}/`;
}

/** The PAGE_COPY key of a page: its route, or for an app's root page the app's name (the builder's root is 'builder'). */
export function copyKey(base: string, route: string): string {
  return routeKey(route) || routeKey(base.replace(/^\/?design\b/, ''));
}

/** Everything one page needs for its link preview, ready for buildMeta. */
export function pageMeta(base: string, route: string, lang: ShareLang = 'fr'): MetaInput {
  const copy = copyFor(copyKey(base, route));
  const other: ShareLang = lang === 'fr' ? 'en' : 'fr';
  const title = copy.title[lang];
  const root = `${SITE_ORIGIN}${base.replace(/\/+$/, '')}`;
  return {
    app: SHARE_APP,
    page: title,
    description: copy.description[lang],
    url: pageUrl(base, route),
    image: {
      url: `${root}/og/${shareSlug(route)}.png`,
      alt: `${title}, ${SHARE_APP}`,
    },
    locale: LOCALE[lang],
    alternateLocales: [LOCALE[other]],
    themeColor: THEME_COLOR,
    icons: {
      svg: ICON_URLS.svg,
      ico: ICON_URLS.ico,
      png16: ICON_URLS.png16,
      png32: ICON_URLS.png32,
      png192: ICON_URLS.png192,
      appleTouch: ICON_URLS.appleTouch,
      maskIcon: ICON_URLS.maskIcon,
      maskColor: ICON_COLORS.disc,
      msTile: ICON_URLS.msTile,
      msTileColor: MS_TILE_COLOR,
    },
    manifest: `${root}/manifest.webmanifest`,
  };
}

/** The web manifest of an app base: name, icon and standalone display, so the app can be installed. */
export function webManifest(base: string): string {
  const root = base.replace(/\/+$/, '');
  return `${JSON.stringify(
    {
      name: 'Blue Design',
      short_name: SHARE_APP,
      start_url: `${root}/`,
      scope: `${root}/`,
      display: 'standalone',
      background_color: THEME_COLOR,
      theme_color: THEME_COLOR,
      icons: [
        { src: ICON_URLS.svg, sizes: 'any', type: 'image/svg+xml' },
        { src: ICON_URLS.png192, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: ICON_URLS.png512, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: ICON_URLS.maskable512, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  )}\n`;
}

/** Title of a page in the given language, shown in the share card. */
export function pageCardText(
  route: string,
  lang: ShareLang = 'fr',
  base = '/design',
): { title: string; subtitle: string } {
  const copy = copyFor(copyKey(base, route));
  return { title: copy.title[lang], subtitle: copy.description[lang] };
}
