/**
 * share-copy.ts: the hand-written link-preview copy of every public page of Bleuet, in both languages.
 *
 * Where it lives: packages/meta. share-pages.ts reads PAGE_COPY to build the title, description and card of a route.
 * Problem: a pasted link must show a real product, so each page says what it is in the words of the farm
 * (fields, pies, harvest) while naming Blue Design, the system the tool is built with, where that is the point.
 * What it gives you: PAGE_COPY, keyed by route ('' is the app root, 'app/orchard' a nested page), and SITE_DESCRIPTION
 * for any route that has no entry of its own. Titles are unique per route so no two pages share a card, and every
 * description stays between 20 and 200 characters (a test in route-meta.test.ts checks both).
 * Worth knowing: French is written with the Québec spacing by qc(), so the strings below use plain spaces.
 */

export type ShareLang = 'fr' | 'en';
export type ShareText = Record<ShareLang, string>;

export interface PageCopy {
  title: ShareText;
  description: ShareText;
  /** A shorter line for the card, which fits about two lines; the description is used when this is absent. */
  card?: ShareText;
}

/** Québec typography: a non-breaking space before a colon or a semicolon and inside « ». */
const qc = (fr: string): string =>
  fr
    .replace(/(\S) ([:;])/g, '$1\u00a0$2')
    .replace(/« /g, '«\u00a0')
    .replace(/ »/g, '\u00a0»');

const page = (titleFr: string, titleEn: string, descFr: string, descEn: string): PageCopy => ({
  title: { fr: qc(titleFr), en: titleEn },
  description: { fr: qc(descFr), en: descEn },
});

/** Shown for a route that has no copy of its own. */
export const SITE_DESCRIPTION: ShareText = {
  fr: qc(
    'Bleuet : l’outil pour cultiver le bleuet, bâti avec le système de design qu’il présente.',
  ),
  en: 'Bleuet: the tool for growing blueberries, built with the design system it presents.',
};

/** Hand-written copy for every route in scripts/routes.mjs. */
export const PAGE_COPY: Record<string, PageCopy> = {
  '': {
    ...page(
      'Cultiver le bleuet',
      'Growing blueberries',
      'Bleuet suit vos champs, vos cueillettes et vos tartes. Un outil bâti avec Blue Design, le système de design qu’il présente.',
      'Bleuet tracks your fields, your picking and your pies. A tool built with Blue Design, the design system it presents.',
    ),
    // The card shows two lines of text, so the home page gets a line that fits.
    card: {
      fr: 'Du rang à la tarte, avec Blue Design.',
      en: 'From row to pie, built with Blue Design.',
    },
  },
  elements: page(
    'Éléments',
    'Elements',
    'Les formes de base de Blue Design, cercle, carré, triangle, texte et icône, avec lesquelles chaque écran de la ferme est dessiné.',
    'The basic shapes of Blue Design, circle, square, triangle, text and icon, that every farm screen is drawn with.',
  ),
  components: page(
    'Composants',
    'Components',
    'Chaque composant de Blue Design, en direct et au travail dans Bleuet : tableaux de tartes, tableau des tâches, graphiques du sol.',
    'Every Blue Design component, live and at work in Bleuet: pie tables, the task board, soil charts.',
  ),
  particles: page(
    'Particules',
    'Particles',
    'Pollen, pétales, gel, pluie, abeilles et confettis de bleuets : les particules de Blue Design, avec leur réglage de qualité.',
    'Pollen, blossom, frost, rain, bees and blueberry confetti: Blue Design particles, with their quality setting.',
  ),
  onboarding: page(
    'Bienvenue',
    'Welcome',
    'La première visite de la Ferme Bleuet, pas à pas : la langue, le thème et un tour de la ferme.',
    'Your first visit to Ferme Bleuet, step by step: language, theme and a walk around the farm.',
  ),
  'onboarding/theme': page(
    'Bienvenue · Thème',
    'Welcome theme',
    'Clair pour le plein soleil au champ, sombre pour la grange le soir : choisissez le thème de Bleuet.',
    'Light for full sun in the field, dark for the barn at night: choose the Bleuet theme.',
  ),
  'onboarding/tour': page(
    'Bienvenue · Tour',
    'Welcome tour',
    'Un tour de la ferme en quelques écrans : le menu, la recherche, les réglages et la lentille de design.',
    'A walk around the farm in a few screens: the menu, search, settings and the design lens.',
  ),
  automations: page(
    'Automatisations',
    'Automations',
    'Les règles qui agissent à la place du producteur : irrigation au bon moment, alerte de gel, rappel de cueillette.',
    'Rules that act for the grower: irrigation at the right time, frost alerts, picking reminders.',
  ),
  audio: page(
    'Audio',
    'Audio',
    'Le bourdonnement des abeilles, la pluie, le vent et le retour sonore de Bleuet, à écouter et à régler.',
    'Bee hum, rain, wind and the audio feedback of Bleuet, to listen to and tune.',
  ),
  'audio/microphone': page(
    'Microphone',
    'Microphone',
    'Dictez une note de champ : le microphone et la reconnaissance vocale de Bleuet, mains pleines de bleuets.',
    'Dictate a field note: the Bleuet microphone and speech recognition, hands full of blueberries.',
  ),
  roadmap: page(
    'Feuille de route',
    'Roadmap',
    'Ce qui est fait, ce qui vient et ce qui reste à planter dans Bleuet et dans Blue Design.',
    'What is done, what is next and what is still to plant in Bleuet and Blue Design.',
  ),
  status: page(
    'État',
    'Status',
    'L’état des services de la ferme : synchronisation, météo, capteurs et API, à jour.',
    'The state of the farm services: sync, weather, sensors and API, kept up to date.',
  ),
  tests: page(
    'Tests',
    'Tests',
    'Les résultats des tests de Bleuet et de Blue Design, à jour. Biscuit n’en fait pas partie.',
    'The test results of Bleuet and Blue Design, kept up to date. Biscuit is not one of them.',
  ),
  urls: page(
    'Adresses',
    'URL structure',
    'L’arbre des adresses de Bleuet : des vrais chemins, sans dièse, que l’on peut partager tels quels.',
    'The Bleuet URL tree: real paths, no hash, that you can share as they are.',
  ),
  comparisons: page(
    'Comparaisons',
    'Comparisons',
    'Comment Blue Design se compare aux autres systèmes de design, chiffres à l’appui.',
    'How Blue Design compares with other design systems, with numbers.',
  ),
  history: page(
    'Historique',
    'History',
    'Les changements de Bleuet, dans l’ordre où ils ont été faits, avec retour en arrière.',
    'The changes made in Bleuet, in the order they happened, with undo.',
  ),
  changelog: page(
    'Journal des changements',
    'Changelog',
    'Les nouveautés de Bleuet, de la ferme et de Blue Design, version après version.',
    'What is new in Bleuet, the farm and Blue Design, release by release.',
  ),
  about: page(
    'À propos',
    'About',
    'La ferme, l’équipe et l’outil : Bleuet est né à Saint-Félicien le jour où il a fallu remplacer le tableur.',
    'The farm, the team and the tool: Bleuet was born in Saint-Félicien the day the spreadsheet had to go.',
  ),
  'about/credits': page(
    'Crédits',
    'Credits',
    'L’équipe de la ferme, Biscuit compris, et les outils sur lesquels repose Bleuet.',
    'The farm crew, Biscuit included, and the tools Bleuet stands on.',
  ),
  'about/brand': page(
    'Marque',
    'Brand',
    'Le symbole, les couleurs et l’usage de la marque Bleuet, faite avec Blue Design.',
    'The mark, the colours and how to use the Bleuet brand, made with Blue Design.',
  ),
  'about/licenses': page(
    'Licences',
    'Licences',
    'La licence de Bleuet et les avis des bibliothèques libres sur lesquelles il repose.',
    'The Bleuet licence and the notices of the open libraries it stands on.',
  ),
  'about/developer': page(
    'Développeurs',
    'Developers',
    'Journal, console et diagnostic : les outils pour celles et ceux qui bâtissent Bleuet.',
    'Log, console and diagnostics: the tools for the people who build Bleuet.',
  ),
  'settings/appearance': page(
    'Apparence',
    'Appearance settings',
    'Thème, couleurs, taille du texte et mode clair ou sombre, pour lire Bleuet au soleil comme à la grange.',
    'Theme, colours, text size and light or dark mode, to read Bleuet in the sun or in the barn.',
  ),
  'settings/audio': page(
    'Réglages audio',
    'Audio settings',
    'Les réglages du son, de la voix et des ambiances de la ferme.',
    'Sound, voice and farm ambience settings.',
  ),
  'settings/experimental': page(
    'Expérimental',
    'Experimental settings',
    'Les fonctions en essai dans la serre : à activer au besoin, à désactiver sans regret.',
    'Features being trialled in the greenhouse: turn them on as needed, off without regret.',
  ),
  'settings/onboarding': page(
    'Réglages d’accueil',
    'Onboarding settings',
    'Revoir la visite de bienvenue de la Ferme Bleuet : langue, thème et tour de la ferme.',
    'Replay the Ferme Bleuet welcome: language, theme and a walk around the farm.',
  ),
  builder: page(
    'Constructeur',
    'Builder',
    'Composez une page avec les composants de Blue Design, puis exportez du HTML autonome, par exemple une affiche de marché.',
    'Compose a page from Blue Design components, then export standalone HTML, such as a market poster.',
  ),
  section: page(
    'Sections',
    'Sections',
    'Les sections de Bleuet, de la ferme au système de design, d’un seul coup d’œil.',
    'The sections of Bleuet, from the farm to the design system, at a glance.',
  ),
  'section/design': page(
    'Section · Design',
    'Section design',
    'Les pages de design de Blue Design : éléments, composants, particules et thèmes.',
    'The Blue Design pages: elements, components, particles and themes.',
  ),
  'section/farm': page(
    'Section · La ferme',
    'Section the farm',
    'La ferme au quotidien : tableau de bord, terrains, cueillette et tartes, tout dans Bleuet.',
    'The farm day to day: dashboard, fields, picking and pies, all inside Bleuet.',
  ),
  'section/grow': page(
    'Section · Cultiver',
    'Section grow',
    'Cultiver le bleuet : le verger en 3D, l’irrigation, le dépistage des feuilles et les nouveaux champs.',
    'Growing blueberries: the 3D orchard, irrigation, leaf scanning and new fields.',
  ),
  'section/harvest': page(
    'Section · Récolter et cuire',
    'Section harvest and bake',
    'De la cueillette à la tarte : suivi des récoltes, cuisine, recettes, rendements et classement.',
    'From picking to pie: harvest tracking, the kitchen, recipes, yields and grading.',
  ),
  'section/office': page(
    'Section · Bureau',
    'Section office',
    'Le bureau de la ferme : courriels des acheteurs, journal de plantation, parasites et carnet de champ.',
    'The farm office: buyer mail, the planting log, pests and the field journal.',
  ),
  'section/play': page(
    'Section · Jeux et sons',
    'Section play',
    'Pour se détendre entre deux rangs : simulateur de rangées, échecs aux bleuets, sons du verger et photos.',
    'To unwind between rows: the row simulator, berry chess, orchard sounds and photos.',
  ),
  'section/about': page(
    'Section · À propos',
    'Section about',
    'À propos de Bleuet : la ferme, l’équipe, les crédits, la marque et les licences.',
    'About Bleuet: the farm, the team, the credits, the brand and the licences.',
  ),
  'section/layers': page(
    'Section · Couches',
    'Section layers',
    'Les couches de Blue Design : des éléments aux composants, de la baie à la tarte.',
    'The Blue Design layers: from elements to components, from berry to pie.',
  ),
  'section/reference': page(
    'Section · Référence',
    'Section reference',
    'Les pages de référence de Bleuet : adresses, comparaisons et documentation.',
    'The Bleuet reference pages: URLs, comparisons and documentation.',
  ),
  'section/project': page(
    'Section · Projet',
    'Section project',
    'Les pages du projet Bleuet : feuille de route, état, historique et tests.',
    'The Bleuet project pages: roadmap, status, history and tests.',
  ),
  'section/help': page(
    'Section · Aide',
    'Section help',
    'L’aide de Bleuet, pour bien commencer la saison et pour dépanner en plein champ.',
    'Bleuet help, to start the season well and to troubleshoot in the middle of a field.',
  ),
  'section/settings': page(
    'Section · Réglages',
    'Section settings',
    'Les réglages de Bleuet : apparence, audio, accueil et fonctions en essai.',
    'Bleuet settings: appearance, audio, welcome and experimental features.',
  ),
  wiki: page(
    'Guide',
    'Guide',
    'Comment cultiver avec Bleuet, écrit pour les gens de la ferme : un sujet par page.',
    'How to grow with Bleuet, written for the people on the farm: one topic per page.',
  ),
  'wiki/elements': page(
    'Guide · Éléments',
    'Guide elements',
    'Le guide des formes de base de Blue Design, avec des exemples tirés de la ferme.',
    'The guide to the basic Blue Design shapes, with examples from the farm.',
  ),
  'wiki/components': page(
    'Guide · Composants',
    'Guide components',
    'Le guide des composants de Blue Design : quand utiliser un tableau, un tableau de tâches ou une fenêtre.',
    'The guide to Blue Design components: when to use a table, a task board or a popup.',
  ),
  'wiki/themes': page(
    'Guide · Thèmes',
    'Guide themes',
    'Le guide des thèmes visuels : clair, sombre et les habillages de Blue Design.',
    'The guide to visual themes: light, dark and the Blue Design skins.',
  ),
  'wiki/dogfooding': page(
    'Guide · Dogfooding',
    'Guide dogfooding',
    'La règle numéro un du manuel : Biscuit goûte chaque lot, et Bleuet est fait avec ce qu’il décrit.',
    'Rule one of the handbook: Biscuit tastes every batch, and Bleuet is built with what it describes.',
  ),
  'wiki/offline-first': page(
    'Guide · Hors ligne',
    'Guide offline-first',
    'Pas de signal au fond de la terre : écrire sur l’appareil d’abord, synchroniser ensuite.',
    'No signal in the back forty: write to the device first, sync later.',
  ),
  docs: page(
    'Documentation',
    'Docs',
    'Le manuel de Bleuet et de Blue Design. Règle numéro un : utilisez votre propre produit, comme Biscuit.',
    'The handbook of Bleuet and Blue Design. Rule number one: use your own product, like Biscuit does.',
  ),
  'docs/tokens': page(
    'Jetons',
    'Tokens',
    'Les jetons de Blue Design : couleurs, espaces et typographie, la terre et l’eau de chaque écran.',
    'Blue Design tokens: colours, spacing and typography, the soil and water of every screen.',
  ),
  'docs/architecture': page(
    'Architecture',
    'Architecture',
    'Comment les paquets de Blue Design sont organisés, du rang jusqu’au serveur.',
    'How the Blue Design packages are organised, from the row to the server.',
  ),
  'docs/api': page(
    'API',
    'API',
    'L’interface de programmation de Bleuet et ses routes : champs, tâches, tartes et acheteurs.',
    'The Bleuet programming interface and its routes: fields, tasks, pies and buyers.',
  ),
  'docs/contributing': page(
    'Contribuer',
    'Contributing',
    'Comment proposer un changement à Bleuet ou à Blue Design, de la graine au correctif.',
    'How to propose a change to Bleuet or Blue Design, from seed to fix.',
  ),
  blog: page(
    'Blogue',
    'Blog',
    'Notes de version, récolte 2026 et nouvelles de la ferme et de son système de design.',
    'Release notes, the 2026 harvest and news from the farm and its design system.',
  ),
  'blog/welcome': page(
    'Bienvenue sur le blogue',
    'Welcome to the blog',
    'Le premier billet du blogue de Bleuet : pourquoi une ferme de bleuets a bâti son propre système de design.',
    'The first post on the Bleuet blog: why a blueberry farm built its own design system.',
  ),
  'blog/bleuet-1-0': page(
    'Bleuet 1.0',
    'Bleuet 1.0',
    'Notes de version : la table des tartes, l’assistant de plantation et la cueillette hors ligne.',
    'Release notes: the pie table, the planting wizard and offline picking.',
  ),
  'blog/we-replaced-the-spreadsheet': page(
    'Adieu, chiffrier',
    'Goodbye, spreadsheet',
    'Le chiffrier de la ferme est devenu une table, un tableau et un document faits avec les composants qu’il décrit.',
    'The farm spreadsheet became a table, a board and a document built with the components they describe.',
  ),
  'blog/harvest-2026': page(
    'Récolte 2026',
    'Harvest 2026',
    'Hectares, arbustes, tartes cuites et acheteurs : les chiffres de la saison, avec leur provenance.',
    'Hectares, bushes, pies baked and buyers: the numbers of the season, with where they come from.',
  ),
  'blog/why-our-dog-is-our-qa': page(
    'Notre chien, notre assurance qualité',
    'Our dog, our QA',
    'Une baie par lot, un chien, une règle : si Biscuit la recrache, on ouvre un billet.',
    'One berry per batch, one dog, one rule: if Biscuit spits it out, we open a ticket.',
  ),
  'blog/frost-night': page(
    'Nuit de gel',
    'Frost night',
    'Comment trois alertes et un bouton ont sauvé la floraison de la Pointe Nord.',
    'How three alerts and one button saved the Pointe Nord bloom.',
  ),
  'app/operations': page(
    'Démo',
    'Demo',
    'Chaque composant et chaque système de Blue Design au travail dans Bleuet, dans un seul banc d’essai en direct.',
    'Every component and system of Blue Design at work in Bleuet, in one live test bed.',
  ),
  'app/picking': page(
    'Démo · Cueillette hors ligne',
    'Demo offline picking',
    'Une liste de cueillette qui fonctionne sans réseau et se synchronise au retour du signal.',
    'A picking list that works without a signal and syncs when it comes back.',
  ),
  'app/berry-sage': page(
    'Démo · Sage des baies',
    'Demo Berry Sage',
    'Le Sage des baies répond aux questions sur la ferme, à la voix ou au clavier.',
    'The Berry Sage answers questions about the farm, by voice or keyboard.',
  ),
  'app/profile': page(
    'Démo · Réglages',
    'Demo settings',
    'Les réglages de la ferme, prêts à l’emploi : profil, thème, son et raccourcis.',
    'Farm settings, ready to use: profile, theme, sound and shortcuts.',
  ),
  'app/soundscapes': page(
    'Démo · Ambiances',
    'Demo ambience',
    'Bourdonnement d’abeilles, pluie et vent : les sons de la ferme, à écouter et à essayer.',
    'Bee hum, rain and wind: the sounds of the farm, to listen to and try.',
  ),
  'app/leaf-scanner': page(
    'Démo · Lecture des feuilles',
    'Demo leaf scanner',
    'Photographiez une feuille avec la caméra du navigateur pour repérer une carence ou une maladie.',
    'Photograph a leaf with the browser camera to spot a deficiency or a disease.',
  ),
  'app/chess': page(
    'Démo · Échiquier',
    'Demo chess board',
    'Un échiquier jouable pour les pauses du midi, entre deux rangs de bleuets.',
    'A playable chess board for lunch breaks, between two rows of blueberries.',
  ),
  'app/recipes': page(
    'Démo · Livre de recettes',
    'Demo recipe book',
    'Tournez les pages du livre de recettes de tartes aux bleuets, une fournée à la fois.',
    'Turn the pages of the blueberry pie recipe book, one batch at a time.',
  ),
  'app/phone': page(
    'Démo · Pastilles',
    'Demo badges',
    'Les pastilles et les indicateurs d’état de la ferme : cueillette en cours, gel annoncé, hors ligne.',
    'The farm badges and status indicators: picking in progress, frost warning, offline.',
  ),
  'app/new-field': page(
    'Démo · Nouveau champ',
    'Demo new field',
    'Planifiez un nouveau champ pas à pas : variété, sol, nombre de buissons et date de plantation.',
    'Plan a new field step by step: variety, soil, number of bushes and planting date.',
  ),
  'app/harvest': page(
    'Démo · Progression de la récolte',
    'Demo harvest progress',
    'Suivez la récolte champ par champ, avec le temps restant estimé.',
    'Follow the harvest field by field, with the estimated time left.',
  ),
  'app/photos': page(
    'Démo · Galerie',
    'Demo gallery',
    'Une galerie plein écran des photos de la ferme : floraison, cueillette et tartes sorties du four.',
    'A full-screen gallery of farm photos: blossom, picking and pies fresh from the oven.',
  ),
  'app/grading': page(
    'Démo · Visionneuse',
    'Demo viewer',
    'Zoomez dans une photo de buisson pour compter les baies mûres, avec glisser et pincer.',
    'Zoom into a photo of a bush to count the ripe berries, with drag and pinch.',
  ),
  'app/irrigation': page(
    'Démo · Réseau d’irrigation',
    'Demo irrigation network',
    'Le graphe des champs et des conduites d’irrigation, avec un essai de charge à 100 et à 500 nœuds.',
    'The graph of fields and irrigation lines, with a stress test at 100 and 500 nodes.',
  ),
  'app/pests': page(
    'Démo · Ravageurs et maladies',
    'Demo pests and diseases',
    'Les signalements de drosophile, de moniliose et d’étourneaux, avec filtres et recherche.',
    'Sightings of drosophila, mummy berry and starlings, with filters and search.',
  ),
  'app/kitchen': page(
    'Démo · Tartes et tâches',
    'Demo pies and tasks',
    'Les tableaux de la ferme : recettes de tartes, marges, fournées, et le tableau des tâches avec Biscuit.',
    'The farm tables: pie recipes, margins, bake batches, and the task board with Biscuit.',
  ),
  'app/planting-log': page(
    'Démo · Journal de plantation',
    'Demo planting log',
    'Le journal de plantation présenté comme des commits et des demandes de fusion.',
    'The planting log presented as commits and pull requests.',
  ),
  'app/buyers': page(
    'Démo · Courriels des acheteurs',
    'Demo buyer inbox',
    'Une boîte de courriels pour les acheteurs, les marchés et les livraisons, avec fils et étiquettes.',
    'An inbox for buyers, markets and deliveries, with threads and labels.',
  ),
  'app/yields': page(
    'Démo · Feuille de coûts',
    'Demo cost sheet',
    'La feuille de calcul des coûts : ingrédients, main-d’œuvre et marge de chaque tarte.',
    'The cost spreadsheet: ingredients, labour and the margin of every pie.',
  ),
  'app/journal': page(
    'Démo · Journal de champ',
    'Demo field journal',
    'Un éditeur de documents pour le journal de champ : observations, titres et listes.',
    'A document editor for the field journal: observations, headings and lists.',
  ),
  'app/devices': page(
    'Démo · Entrées',
    'Demo inputs',
    'Clavier, souris, toucher, stylet et manette : toutes les façons de piloter Bleuet, essayées en direct.',
    'Keyboard, mouse, touch, pen and gamepad: every way to drive Bleuet, tried live.',
  ),
  'app/devices/keyboard': page(
    'Entrées · Clavier',
    'Inputs keyboard',
    'Les touches et les raccourcis de Bleuet, lus en direct pendant que vous tapez.',
    'The keys and shortcuts of Bleuet, read live as you type.',
  ),
  'app/devices/mouse': page(
    'Entrées · Souris',
    'Inputs mouse',
    'Clic, clic droit, molette et glisser : la souris dans Bleuet, essayée en direct.',
    'Click, right click, wheel and drag: the mouse in Bleuet, tried live.',
  ),
  'app/devices/touch': page(
    'Entrées · Toucher',
    'Inputs touch',
    'Toucher, pincer et glisser sur téléphone, essayés en direct.',
    'Tap, pinch and swipe on a phone, tried live.',
  ),
  'app/devices/pen': page(
    'Entrées · Stylet',
    'Inputs pen',
    'Le stylet : pression, inclinaison et tracé, lus en direct.',
    'The pen: pressure, tilt and stroke, read live.',
  ),
  'app/devices/gamepad': page(
    'Entrées · Manette',
    'Inputs gamepad',
    'Une manette branchée : ses boutons et ses axes, lus en direct.',
    'A connected gamepad: its buttons and axes, read live.',
  ),
  'app/devices/clipboard': page(
    'Entrées · Presse-papiers',
    'Inputs clipboard',
    'Copier et coller du texte et des images, essayés en direct.',
    'Copy and paste text and images, tried live.',
  ),
  'app/devices/sensors': page(
    'Entrées · Capteurs',
    'Inputs sensors',
    'Les capteurs de l’appareil : position, orientation et lumière, lus en direct.',
    'The device sensors: position, orientation and light, read live.',
  ),
  'app/orchard': page(
    'Démo · Champs en 3D',
    'Demo fields in 3D',
    'Un buisson de bleuets qui mûrit du vert au bleu profond, et la carte des champs en relief selon le rendement.',
    'A blueberry bush ripening from green to deep blue, and the field map raised by yield.',
  ),
  'app/orchard-game': page(
    'Démo · Verger en jeu',
    'Demo orchard game',
    'Un petit verger à parcourir en 3D : les rangs, les buissons et la grange, avec son éditeur de scène.',
    'A small orchard to walk through in 3D: rows, bushes and the barn, with its scene editor.',
  ),
};
