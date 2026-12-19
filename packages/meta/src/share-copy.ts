/**
 * share-copy.ts: the hand-written link-preview copy of every public page of Blue Design, in both languages.
 *
 * Where it lives: packages/meta. share-pages.ts reads PAGE_COPY to build the title, description and card of a route.
 * Problem: a pasted link must tell a designer or developer what the page shows and what it teaches, so each page
 * names its component or pattern (a data table, a node graph, a kanban board) and the design idea behind it (tokens,
 * skins, states, density). The sample data is a made-up blueberry farm; the copy says so plainly where it matters.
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
    'Blue Design : composants, jetons, habillages et écrans réunis dans un seul système de design pour toutes les applications.',
  ),
  en: 'Blue Design: components, tokens, skins and screens in one design system for every app.',
};

/** Hand-written copy for every route in scripts/routes.mjs. */
export const PAGE_COPY: Record<string, PageCopy> = {
  '': {
    ...page(
      'Système de design',
      'Design system',
      'Blue Design : composants, jetons, habillages, écrans et éditeur visuel. Un seul kit pour toutes les applications Assembly Point.',
      'Blue Design: components, tokens, skins, screens and a visual editor. One kit for every Assembly Point app.',
    ),
    // The card shows two lines of text, so the home page gets a line that fits.
    card: {
      fr: 'Un seul kit pour toutes les applications.',
      en: 'One kit for every app.',
    },
  },
  elements: page(
    'Éléments',
    'Elements',
    'Cercle, carré, triangle, texte et icône : les cinq éléments de base de Blue Design, avec leurs variantes, leurs tailles et leurs états.',
    'Circle, square, triangle, text and icon: the five base elements of Blue Design, with their variants, sizes and states.',
  ),
  components: page(
    'Composants',
    'Components',
    'Chaque composant de Blue Design en direct : variantes, états vide, chargement et erreur, thèmes clair et sombre. Les données sont fictives (une bleuetière).',
    'Every Blue Design component live: variants, empty, loading and error states, light and dark themes. The data is made up (a blueberry farm).',
  ),
  particles: page(
    'Particules',
    'Particles',
    'Pollen, pétales, gel, pluie et confettis : les effets de particules de Blue Design, avec leur réglage de qualité et le mode économie.',
    'Pollen, blossom, frost, rain and confetti: Blue Design particle effects, with their quality setting and economy mode.',
  ),
  onboarding: page(
    'Bienvenue',
    'Welcome',
    'Le parcours de première visite, pas à pas : la langue, le thème et un tour de l’interface. Un modèle d’accueil à copier.',
    'The first-visit flow, step by step: language, theme and a tour of the interface. An onboarding pattern to copy.',
  ),
  'onboarding/theme': page(
    'Bienvenue · Thème',
    'Welcome theme',
    'Choisir le thème clair ou sombre dès l’accueil : un sélecteur de thème avec aperçu immédiat.',
    'Pick the light or dark theme at the very start: a theme picker with an instant preview.',
  ),
  'onboarding/tour': page(
    'Bienvenue · Tour',
    'Welcome tour',
    'Une visite guidée de l’interface en quelques écrans : le menu, la recherche, les réglages et la lentille de design.',
    'A guided tour of the interface in a few screens: the menu, search, settings and the design lens.',
  ),
  automations: page(
    'Automatisations',
    'Automations',
    'Un éditeur de règles « si, alors » : déclencheurs, conditions et actions. Les exemples sont fictifs (une bleuetière).',
    'An if-then rule editor: triggers, conditions and actions. The examples are made up (a blueberry farm).',
  ),
  audio: page(
    'Audio',
    'Audio',
    'Les sons de l’interface de Blue Design : ambiances, retour sonore et lecteur, à écouter et à régler.',
    'The sounds of the Blue Design interface: ambience, audio feedback and a player, to listen to and tune.',
  ),
  'audio/microphone': page(
    'Microphone',
    'Microphone',
    'Le microphone et la reconnaissance vocale : dicter du texte, avec niveau d’entrée, permission et états d’erreur.',
    'The microphone and speech recognition: dictate text, with input level, permission and error states.',
  ),
  roadmap: page(
    'Feuille de route',
    'Roadmap',
    'Ce qui est fait, ce qui est en cours et ce qui vient dans Blue Design : composants, jetons, habillages et écrans.',
    'What is done, in progress and next in Blue Design: components, tokens, skins and screens.',
  ),
  status: page(
    'État',
    'Status',
    'L’état des services : synchronisation, API et déploiement, à jour, avec les indicateurs en ligne, dégradé et hors ligne.',
    'The state of the services: sync, API and deploys, kept up to date, with online, degraded and offline indicators.',
  ),
  tests: page(
    'Tests',
    'Tests',
    'Les résultats des tests de Blue Design, à jour, par paquet et par composant.',
    'The Blue Design test results, kept up to date, by package and by component.',
  ),
  urls: page(
    'Adresses',
    'URL structure',
    'L’arbre des adresses de Blue Design : de vrais chemins, sans dièse, que l’on peut partager tels quels.',
    'The Blue Design URL tree: real paths, no hash, that you can share as they are.',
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
    'Le panneau d’historique : les changements dans l’ordre où ils ont été faits, avec annuler et rétablir.',
    'The history panel: changes in the order they were made, with undo and redo.',
  ),
  changelog: page(
    'Journal des changements',
    'Changelog',
    'Les nouveautés de Blue Design, version après version : composants, jetons, habillages et écrans.',
    'What is new in Blue Design, release by release: components, tokens, skins and screens.',
  ),
  about: page(
    'À propos',
    'About',
    'Blue Design : ce que c’est, qui le fait et pourquoi un seul système de design sert toutes les applications.',
    'Blue Design: what it is, who makes it and why one design system serves every app.',
  ),
  'about/credits': page(
    'Crédits',
    'Credits',
    'L’équipe et les outils libres sur lesquels repose Blue Design.',
    'The team and the open tools Blue Design stands on.',
  ),
  'about/brand': page(
    'Marque',
    'Brand',
    'Le symbole, les couleurs et l’usage de la marque Blue Design, dessinée avec ses propres jetons.',
    'The mark, the colours and how to use the Blue Design brand, drawn with its own tokens.',
  ),
  'about/licenses': page(
    'Licences',
    'Licences',
    'La licence de Blue Design et les avis des bibliothèques libres sur lesquelles il repose.',
    'The Blue Design licence and the notices of the open libraries it stands on.',
  ),
  privacy: page(
    'Confidentialité',
    'Privacy',
    'Ce que Blue Design garde, ce qu’il envoie ailleurs et comment l’arrêter.',
    'What Blue Design keeps, what it sends elsewhere and how to stop it.',
  ),
  'about/developer': page(
    'Développeurs',
    'Developers',
    'Journal, console et diagnostic : les outils pour celles et ceux qui bâtissent avec Blue Design.',
    'Log, console and diagnostics: the tools for the people who build with Blue Design.',
  ),
  'settings/appearance': page(
    'Apparence',
    'Appearance settings',
    'Thème, couleurs, taille du texte et mode clair ou sombre : le panneau d’apparence de Blue Design.',
    'Theme, colours, text size and light or dark mode: the Blue Design appearance panel.',
  ),
  'settings/audio': page(
    'Réglages audio',
    'Audio settings',
    'Les réglages du son et de la voix : volumes, ambiances et retour sonore.',
    'Sound and voice settings: volumes, ambience and audio feedback.',
  ),
  'settings/experimental': page(
    'Expérimental',
    'Experimental settings',
    'Les fonctions en essai : à activer au besoin, à désactiver sans regret.',
    'Features being trialled: turn them on as needed, off without regret.',
  ),
  'settings/onboarding': page(
    'Réglages d’accueil',
    'Onboarding settings',
    'Revoir le parcours de bienvenue : langue, thème et tour de l’interface.',
    'Replay the welcome flow: language, theme and a tour of the interface.',
  ),
  builder: page(
    'Constructeur',
    'Builder',
    'Composez une page avec les composants de Blue Design par glisser-déposer, puis exportez du HTML autonome.',
    'Compose a page from Blue Design components by drag and drop, then export standalone HTML.',
  ),
  section: page(
    'Sections',
    'Sections',
    'Les sections de Blue Design d’un seul coup d’œil : composants, écrans, documentation et réglages.',
    'The sections of Blue Design at a glance: components, screens, documentation and settings.',
  ),
  'section/design': page(
    'Section · Design',
    'Section design',
    'Les pages de design de Blue Design : éléments, composants, particules et thèmes.',
    'The Blue Design pages: elements, components, particles and themes.',
  ),
  'section/farm': page(
    'Section · Écrans',
    'Section screens',
    'Des écrans complets assemblés avec Blue Design : tableau de bord, tables, boîte de réception, éditeur. Les données sont fictives (une bleuetière).',
    'Full screens built with Blue Design: dashboard, tables, inbox, editor. The data is made up (a blueberry farm).',
  ),
  'section/grow': page(
    'Section · 3D et graphes',
    'Section 3D and graphs',
    'Scène 3D, graphe de nœuds, caméra et assistant en étapes. Les données sont fictives (une bleuetière).',
    'A 3D scene, a node graph, the camera and a step-by-step wizard. The data is made up (a blueberry farm).',
  ),
  'section/harvest': page(
    'Section · Tables et suivi',
    'Section tables and tracking',
    'Barres de progression, table de données, tableur, livre à pages et visionneuse d’images. Les données sont fictives (une bleuetière).',
    'Progress bars, data table, spreadsheet, paged book and image viewer. The data is made up (a blueberry farm).',
  ),
  'section/office': page(
    'Section · Outils de travail',
    'Section work tools',
    'Boîte de réception, historique de versions, suivi de tickets et éditeur de documents. Les données sont fictives (une bleuetière).',
    'Inbox, version history, ticket tracker and document editor. The data is made up (a blueberry farm).',
  ),
  'section/play': page(
    'Section · Jeux et sons',
    'Section play',
    'Échecs, ambiances sonores, scène 3D et galerie de photos : l’interaction et l’audio mis à l’essai.',
    'Chess, soundscapes, a 3D scene and a photo gallery: interaction and audio put to the test.',
  ),
  'section/about': page(
    'Section · À propos',
    'Section about',
    'À propos de Blue Design : l’équipe, les crédits, la marque et les licences.',
    'About Blue Design: the team, the credits, the brand and the licences.',
  ),
  'section/layers': page(
    'Section · Couches',
    'Section layers',
    'Les couches de Blue Design : des éléments aux composants, puis aux écrans.',
    'The Blue Design layers: from elements to components, then to screens.',
  ),
  'section/reference': page(
    'Section · Référence',
    'Section reference',
    'Les pages de référence de Blue Design : adresses, comparaisons et documentation.',
    'The Blue Design reference pages: URLs, comparisons and documentation.',
  ),
  'section/project': page(
    'Section · Projet',
    'Section project',
    'Les pages du projet Blue Design : feuille de route, état, historique et tests.',
    'The Blue Design project pages: roadmap, status, history and tests.',
  ),
  'section/help': page(
    'Section · Aide',
    'Section help',
    'L’aide de Blue Design : pour bien démarrer et pour dépanner.',
    'Blue Design help: to get started and to troubleshoot.',
  ),
  'section/settings': page(
    'Section · Réglages',
    'Section settings',
    'Les réglages de Blue Design : apparence, audio, accueil et fonctions en essai.',
    'Blue Design settings: appearance, audio, welcome and experimental features.',
  ),
  wiki: page(
    'Guide',
    'Guide',
    'Comment concevoir avec Blue Design, un sujet par page : du choix d’un composant à l’accessibilité.',
    'How to design with Blue Design, one topic per page: from choosing a component to accessibility.',
  ),
  'wiki/elements': page(
    'Guide · Éléments',
    'Guide elements',
    'Le guide des éléments de base de Blue Design : quand utiliser un cercle, un carré, un triangle, un texte ou une icône.',
    'The guide to the basic Blue Design elements: when to use a circle, a square, a triangle, text or an icon.',
  ),
  'wiki/components': page(
    'Guide · Composants',
    'Guide components',
    'Le guide des composants de Blue Design : quand utiliser une table, un tableau kanban ou une fenêtre.',
    'The guide to Blue Design components: when to use a table, a kanban board or a popup.',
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
    'La règle numéro un : utiliser ce que l’on décrit. Blue Design est fait avec ses propres composants.',
    'Rule one: use what you describe. Blue Design is built with its own components.',
  ),
  'wiki/offline-first': page(
    'Guide · Hors ligne',
    'Guide offline-first',
    'Écrire sur l’appareil d’abord, synchroniser ensuite : le modèle hors ligne et ses états de réseau.',
    'Write to the device first, sync later: the offline-first model and its network states.',
  ),
  docs: page(
    'Documentation',
    'Docs',
    'Le manuel de Blue Design : jetons, architecture, API et contribution. Règle numéro un : utilisez votre propre produit.',
    'The Blue Design handbook: tokens, architecture, API and contributing. Rule number one: use your own product.',
  ),
  'docs/tokens': page(
    'Jetons',
    'Tokens',
    'Les jetons de Blue Design : couleurs, espaces et typographie, la base de chaque écran et de chaque habillage.',
    'Blue Design tokens: colours, spacing and typography, the base of every screen and every skin.',
  ),
  'docs/architecture': page(
    'Architecture',
    'Architecture',
    'Comment les paquets de Blue Design sont organisés, des jetons aux écrans jusqu’au serveur.',
    'How the Blue Design packages are organised, from tokens to screens to the server.',
  ),
  'docs/api': page(
    'API',
    'API',
    'L’interface de programmation de Blue Design et ses routes, documentées avec des exemples.',
    'The Blue Design programming interface and its routes, documented with examples.',
  ),
  'docs/contributing': page(
    'Contribuer',
    'Contributing',
    'Comment proposer un changement à Blue Design, de l’idée au correctif.',
    'How to propose a change to Blue Design, from idea to fix.',
  ),
  blog: page(
    'Blogue',
    'Blog',
    'Notes de version, guides pratiques et nouvelles de Blue Design : composants, jetons et habillages.',
    'Release notes, how-tos and news from Blue Design: components, tokens and skins.',
  ),
  'blog/welcome': page(
    'Bienvenue sur le blogue de Blue Design',
    'Welcome to the Blue Design blog',
    'Le premier billet du blogue de Blue Design : pourquoi un système de design commun pour toutes les applications.',
    'The first post on the Blue Design blog: why one shared design system for every app.',
  ),
  'blog/bleuet-1-0': page(
    'Version 1.0',
    'Version 1.0',
    'Notes de version : la table de données, l’assistant en étapes et le mode hors ligne.',
    'Release notes: the data table, the step-by-step wizard and offline mode.',
  ),
  'blog/we-replaced-the-spreadsheet': page(
    'Choisir le bon composant',
    'Choosing the right component',
    'Un chiffrier est devenu une table, un tableau et un document faits avec les composants qu’il décrit.',
    'A spreadsheet became a table, a board and a document built with the components they describe.',
  ),
  'blog/harvest-2026': page(
    'Tableau de bord : des chiffres avec leur source',
    'Dashboard: numbers with their source',
    'Un chiffre dit d’où il vient et quand il a été obtenu : le principe, avec des données fictives (une bleuetière).',
    'A number says where it comes from and when it was fetched: the principle, with made-up data (a blueberry farm).',
  ),
  'blog/why-our-dog-is-our-qa': page(
    'Assurance qualité',
    'Quality assurance',
    'Un test par composant et par état : comment chaque variante est vérifiée avant d’être publiée.',
    'One test per component and per state: how each variant is checked before it ships.',
  ),
  'blog/frost-night': page(
    'Automatisations : alertes à temps',
    'Automations: alerts in time',
    'Un déclencheur, une condition, une action : concevoir des alertes qui préviennent à temps. L’exemple est fictif (une alerte de gel).',
    'A trigger, a condition, an action: designing alerts that warn in time. The example is made up (a frost alert).',
  ),
  'app/operations': page(
    'Démo',
    'Demo',
    'Chaque composant et chaque système de Blue Design dans un seul banc d’essai en direct. Les données sont fictives (une bleuetière).',
    'Every component and system of Blue Design in one live test bed. The data is made up (a blueberry farm).',
  ),
  'app/picking': page(
    'Démo · Liste hors ligne',
    'Demo offline list',
    'Une liste qui fonctionne sans réseau et se synchronise au retour du signal : états hors ligne, en attente et synchronisé.',
    'A list that works without a signal and syncs when it comes back: offline, pending and synced states.',
  ),
  'app/berry-sage': page(
    'Démo · Assistant',
    'Demo assistant',
    'Un assistant conversationnel, à la voix ou au clavier : bulles de message, saisie, chargement et erreur.',
    'A conversational assistant, by voice or keyboard: message bubbles, input, loading and error states.',
  ),
  'app/profile': page(
    'Démo · Réglages',
    'Demo settings',
    'Un écran de réglages prêt à l’emploi : profil, thème, son et raccourcis.',
    'A ready-to-use settings screen: profile, theme, sound and shortcuts.',
  ),
  'app/soundscapes': page(
    'Démo · Ambiances',
    'Demo ambience',
    'Bourdonnement, pluie et vent : des ambiances sonores avec un volume par piste, à écouter et à essayer.',
    'Hum, rain and wind: soundscapes with a volume per track, to listen to and try.',
  ),
  'app/leaf-scanner': page(
    'Démo · Caméra',
    'Demo camera',
    'Capturer une image avec la caméra du navigateur : permission, aperçu en direct et résultat d’analyse. Données fictives.',
    'Capture an image with the browser camera: permission, live preview and analysis result. The data is made up.',
  ),
  'app/chess': page(
    'Démo · Échiquier',
    'Demo chess board',
    'Un échiquier jouable : plateau, pièces et coups légaux, pour mettre l’interaction à l’essai.',
    'A playable chess board: board, pieces and legal moves, to put interaction to the test.',
  ),
  'app/recipes': page(
    'Démo · Livre à pages',
    'Demo paged book',
    'Un livre dont on tourne les pages : navigation, animation et mise en page. Les recettes de tartes sont fictives.',
    'A book you turn the pages of: navigation, animation and layout. The pie recipes are made up.',
  ),
  'app/phone': page(
    'Démo · Pastilles',
    'Demo badges',
    'Les pastilles et les indicateurs d’état : en cours, avertissement, hors ligne, avec leurs variantes de couleur.',
    'Badges and status indicators: in progress, warning, offline, with their colour variants.',
  ),
  'app/new-field': page(
    'Démo · Assistant en étapes',
    'Demo wizard',
    'Un formulaire en plusieurs étapes : validation par champ, progression et résumé. Les données sont fictives (une bleuetière).',
    'A multi-step form: per-field validation, progress and a summary. The data is made up (a blueberry farm).',
  ),
  'app/harvest': page(
    'Démo · Progression',
    'Demo progress',
    'Suivre l’avancement de plusieurs tâches avec des barres de progression et le temps restant estimé.',
    'Follow the progress of several tasks with progress bars and the estimated time left.',
  ),
  'app/photos': page(
    'Démo · Galerie',
    'Demo gallery',
    'Une galerie plein écran : grille de miniatures, visionneuse, navigation au clavier et au toucher.',
    'A full-screen gallery: thumbnail grid, viewer, keyboard and touch navigation.',
  ),
  'app/grading': page(
    'Démo · Visionneuse',
    'Demo viewer',
    'Zoomer dans une image : glisser, pincer et molette, avec des repères posés sur l’image.',
    'Zoom into an image: drag, pinch and wheel, with markers placed on the image.',
  ),
  'app/irrigation': page(
    'Démo · Graphe de nœuds',
    'Demo node graph',
    'Un graphe de nœuds et de liens, avec un essai de charge à 100 et à 500 nœuds.',
    'A graph of nodes and links, with a stress test at 100 and 500 nodes.',
  ),
  'app/pests': page(
    'Démo · Suivi de tickets',
    'Demo ticket tracker',
    'Un suivi de tickets avec filtres, recherche, étiquettes et états. Les données sont fictives (une bleuetière).',
    'A ticket tracker with filters, search, labels and states. The data is made up (a blueberry farm).',
  ),
  'app/kitchen': page(
    'Démo · Tables et kanban',
    'Demo tables and kanban',
    'Une table de données triable, avec marges et totaux, et un tableau kanban en colonnes. Les données sont fictives (une bleuetière).',
    'A sortable data table with margins and totals, and a kanban board in columns. The data is made up (a blueberry farm).',
  ),
  'app/planting-log': page(
    'Démo · Historique de versions',
    'Demo version history',
    'Un historique présenté comme des commits et des demandes de fusion, avec différences et étiquettes d’état.',
    'A history shown as commits and pull requests, with diffs and status labels.',
  ),
  'app/buyers': page(
    'Démo · Boîte de réception',
    'Demo inbox',
    'Une boîte de courriels avec fils, étiquettes et lecture. Les données sont fictives (une bleuetière).',
    'An email inbox with threads, labels and a reading pane. The data is made up (a blueberry farm).',
  ),
  'app/yields': page(
    'Démo · Tableur',
    'Demo spreadsheet',
    'Un tableur avec formules, totaux et mise en forme : coût, main-d’œuvre et marge. Les données sont fictives.',
    'A spreadsheet with formulas, totals and formatting: cost, labour and margin. The data is made up.',
  ),
  'app/journal': page(
    'Démo · Éditeur de documents',
    'Demo document editor',
    'Un éditeur de documents : titres, listes et mise en forme du texte.',
    'A document editor: headings, lists and text formatting.',
  ),
  'app/share': page(
    'Vues partagées',
    'Shared views',
    'Partagez un lien public de votre avancement : projets, tâches et sous-tâches avec cercles de progression et temps restant.',
    'Share a public link to your progress: projects, tasks and sub tasks with progress circles and time left.',
  ),
  share: page(
    'Avancement partagé',
    'Shared progress',
    'Une liste de tâches et de projets avec l’avancement de chacun et le temps restant.',
    'A list of tasks and projects with the progress of each and the time left.',
  ),
  'app/devices': page(
    'Démo · Entrées',
    'Demo inputs',
    'Clavier, souris, toucher, stylet et manette : toutes les façons de piloter une interface, essayées en direct.',
    'Keyboard, mouse, touch, pen and gamepad: every way to drive an interface, tried live.',
  ),
  'app/devices/keyboard': page(
    'Entrées · Clavier',
    'Inputs keyboard',
    'Les touches et les raccourcis de Blue Design, lus en direct pendant que vous tapez.',
    'The keys and shortcuts of Blue Design, read live as you type.',
  ),
  'app/devices/mouse': page(
    'Entrées · Souris',
    'Inputs mouse',
    'Clic, clic droit, molette et glisser : la souris dans Blue Design, essayée en direct.',
    'Click, right click, wheel and drag: the mouse in Blue Design, tried live.',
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
    'Démo · Scène 3D',
    'Demo 3D scene',
    'Une scène 3D interactive : un objet qui change de couleur du vert au bleu profond et une carte en relief. Données fictives.',
    'An interactive 3D scene: an object that shifts from green to deep blue and a relief map. The data is made up.',
  ),
  'app/orchard-game': page(
    'Démo · Éditeur de scène 3D',
    'Demo 3D scene editor',
    'Une scène 3D à parcourir, avec son éditeur de scène : rangées, objets et caméra.',
    'A 3D scene to walk through, with its scene editor: rows, objects and camera.',
  ),
};
