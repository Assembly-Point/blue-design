/**
 * componentDocs.ts: the documentation popup text for each component package on /components.
 *
 * Where it lives: apps/site/src. Read by ComponentGallery.tsx, which opens one Dialog per package.
 * Problem: a builder wants to know what a package holds and how to import it, without leaving the
 * gallery. The long reference stays in the wiki (docTopics.ts); this file is the short version.
 * What it does: one entry per package in ComponentGallery, with a summary, a usage line and a few
 * sentences in French and English. French is written first.
 * Gotcha: keep `pkg` equal to the package name in ComponentGallery, and keep the paragraph count
 * the same in both languages (componentDocs.test.ts checks both).
 */
import type { Lang } from './docTopics';

export interface ComponentDoc {
  pkg: string;
  usage: string;
  summary: Record<Lang, string>;
  body: Record<Lang, string[]>;
}

export const COMPONENT_DOCS: ComponentDoc[] = [
  {
    pkg: '@blue-design/ui',
    usage: "import { Button, Dialog, SidePanel, SplitPane } from '@blue-design/ui';",
    summary: {
      fr: 'Les contrôles de base : boutons, champs, fenêtres et panneaux.',
      en: 'The basic controls: buttons, inputs, popups and panels.',
    },
    body: {
      fr: [
        'Chaque contrôle a une icône, des états vides, de chargement, d’erreur et désactivés, et s’adapte au clair, au sombre et aux thèmes.',
        'Les fenêtres (Dialog) mettent l’action principale à droite, dans le pied de page, et le bouton de fermeture loin du bord droit.',
      ],
      en: [
        'Every control has an icon and handles empty, loading, error and disabled states, in light, dark and every theme.',
        'Popups (Dialog) put the primary action on the right, in the footer, and the close button far from the right edge.',
      ],
    },
  },
  {
    pkg: '@blue-design/data',
    usage: "import { DataTable, Gantt, Kanban, MindMap } from '@blue-design/data';",
    summary: {
      fr: 'Tableaux, arbres, calendrier, Gantt, carte mentale, kanban et documents.',
      en: 'Tables, trees, calendar, Gantt, mind map, kanban and documents.',
    },
    body: {
      fr: [
        'Les vues de données partagent le même modèle : une liste d’éléments avec des propriétés alignées en colonnes. Le tri et la recherche fonctionnent dans toutes les vues.',
        'Un élément créé apparaît tout de suite, et chaque action (archiver, déplacer) se défait avec Ctrl+Z.',
      ],
      en: [
        'Data views share one model: a list of items with properties aligned in columns. Sorting and search work in every view.',
        'A new item appears at once, and every action (archive, move) can be undone with Ctrl+Z.',
      ],
    },
  },
  {
    pkg: '@blue-design/charts',
    usage: "import { BarChart, XYChart, Heatmap, ForceGraph } from '@blue-design/charts';",
    summary: {
      fr: 'Graphiques, cartes de statistiques, carte 2D, graphe et éditeur de nœuds.',
      en: 'Charts, stat tiles, 2D map, graph and node editor.',
    },
    body: {
      fr: [
        'Les graphiques prennent des données déjà préparées et utilisent la palette de la marque. Chaque valeur affiche une info-bulle au survol.',
        'Le panneau de performance montre les images par seconde et la mémoire, et peut passer en mode économie.',
      ],
      en: [
        'Charts take prepared data and use the brand palette. Each value shows a tooltip on hover.',
        'The performance panel shows frames per second and memory, and can switch to economy mode.',
      ],
    },
  },
  {
    pkg: '@blue-design/commands',
    usage: "import { PaletteHost, openCommandPalette } from '@blue-design/commands';",
    summary: {
      fr: 'La palette Ctrl+K, les menus contextuels, annuler et rétablir, les raccourcis.',
      en: 'The Ctrl+K palette, context menus, undo and redo, shortcuts.',
    },
    body: {
      fr: [
        'La palette cherche de façon floue dans les pages et les actions. Le mode IA propose une action et demande une confirmation avant de l’exécuter.',
        'Le clic droit ouvre le même menu partout, et chaque raccourci se change dans les réglages.',
      ],
      en: [
        'The palette searches pages and actions with fuzzy matching. AI mode proposes an action and asks for confirmation before it runs.',
        'Right-click opens the same menu everywhere, and every shortcut can be changed in the settings.',
      ],
    },
  },
  {
    pkg: '@blue-design/feedback',
    usage: "import { ToastHost, NotificationBell, AsyncButton } from '@blue-design/feedback';",
    summary: {
      fr: 'Notifications avec annulation, cloche, boîte de réception et erreurs.',
      en: 'Toasts with undo, bell and inbox, async states and error reports.',
    },
    body: {
      fr: [
        'Une notification dit de quoi il s’agit et peut proposer Annuler. Elle disparaît seule, sauf si elle porte une erreur.',
        'La cloche garde les avis non lus, et un bouton asynchrone montre son propre état pendant une action.',
      ],
      en: [
        'A toast says what it is about and can offer Undo. It goes away by itself, unless it carries an error.',
        'The bell keeps unread notices, and an async button shows its own state while an action runs.',
      ],
    },
  },
  {
    pkg: '@blue-design/three',
    usage: "import { Scene, Viewport3D, MapExtrusion } from '@blue-design/three';",
    summary: {
      fr: 'Scène 3D, extrusion de carte, indicateurs et niveaux de qualité.',
      en: '3D scene, map extrusion, spinners and quality tiers.',
    },
    body: {
      fr: [
        'La scène est construite avec React Three Fiber. Les niveaux de qualité suivent le mode économie, avec des effets plus légers sur un appareil modeste.',
        'La démo 3D montre les scènes dans une page à part, pour les essayer.',
      ],
      en: [
        'The scene is built with React Three Fiber. Quality tiers follow economy mode, with lighter effects on a modest device.',
        'The 3D demo shows the scenes on a page of their own, so you can try them.',
      ],
    },
  },
  {
    pkg: '@blue-design/shell',
    usage: "import { MobileNav, BuildBanner, SwUpdateBanner } from '@blue-design/shell';",
    summary: {
      fr: 'En-tête, navigation, réglages, écran de démarrage et bannière de version.',
      en: 'Header and navigation, settings, splash screen and version banner.',
    },
    body: {
      fr: [
        'La navigation est un panneau latéral sur ordinateur et une barre du bas sur téléphone. Les pages secondaires sont dans la feuille Plus.',
        'Une nouvelle version affiche une bannière, sans recharger la page en cours.',
      ],
      en: [
        'Navigation is a side panel on desktop and a bottom bar on phones. Secondary pages wait in the More sheet.',
        'A new version shows a banner, without reloading the page in use.',
      ],
    },
  },
  {
    pkg: '@blue-design/systems',
    usage: "import { AssistantDock, SaveStatusLine, Onboarding } from '@blue-design/systems';",
    summary: {
      fr: 'Profil, sauvegardes, accueil, automatisations, assistant et carte.',
      en: 'Profile, saves, onboarding, automations, assistant and map.',
    },
    body: {
      fr: [
        'Les sauvegardes se font d’abord en local, puis dans le nuage ou dans Drive quand la personne le choisit.',
        'L’assistant lit le contexte réel de l’application et explique chaque action avant de la lancer.',
      ],
      en: [
        'Saves go to local storage first, then to the cloud or Drive when the person chooses.',
        'The assistant reads the real app context and explains each action before it runs.',
      ],
    },
  },
];
