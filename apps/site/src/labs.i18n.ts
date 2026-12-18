/**
 * labs.i18n.ts: the strings of the experimental and developer pages. French is the source.
 *
 * Where it lives: apps/site/src. Used by LabsSettings.tsx, DeveloperTools.tsx and About.tsx.
 * Gotcha: keep both languages on the same keys. Brand and library names are not translated.
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

export const labsMessages = defineMessages(
  {
    'labs.exp.title': 'Fonctionnalités expérimentales',
    'labs.exp.lead': 'Fonctions en essai. Elles peuvent changer ou disparaître.',
    'labs.exp.badge': 'Expérimental',
    'labs.flag.log-levels': 'Filtrer le journal par niveau',
    'labs.flag.log-levels.text': 'Ajoute des boutons de niveau au journal de la console.',
    'labs.dev.title': 'Mode développeur',
    'labs.dev.lead': 'Outils pour déboguer le wiki. Désactivé par défaut.',
    'labs.dev.toggle': 'Mode développeur',
    'labs.dev.unlocked': 'Mode développeur activé.',
    'labs.dev.open': 'Ouvrir les outils',
    'labs.dev.off': 'Le mode développeur est désactivé. Activez-le dans À propos.',
    'labs.tools.title': 'Outils développeur',
    'labs.ids.title': 'Afficher les identifiants et les chemins',
    'labs.ids.path': 'Chemin :',
    'labs.ids.none': 'Aucun identifiant de journal.',
    'labs.debug.title': 'Panneau de débogage',
    'labs.debug.copy': 'Copier l’état',
    'labs.log.title': 'Journal de la console',
    'labs.log.all': 'Tous',
    'labs.log.clear': 'Vider',
    'labs.log.copy': 'Copier',
    'labs.log.empty': 'Aucune entrée pour l’instant.',
    'labs.copied': 'Copié.',
  },
  {
    'labs.exp.title': 'Experimental features',
    'labs.exp.lead': 'Features still being tried. They may change or disappear.',
    'labs.exp.badge': 'Experimental',
    'labs.flag.log-levels': 'Filter the log by level',
    'labs.flag.log-levels.text': 'Adds level buttons to the console log.',
    'labs.dev.title': 'Developer mode',
    'labs.dev.lead': 'Tools to debug the wiki. Off by default.',
    'labs.dev.toggle': 'Developer mode',
    'labs.dev.unlocked': 'Developer mode unlocked.',
    'labs.dev.open': 'Open the tools',
    'labs.dev.off': 'Developer mode is off. Turn it on in About.',
    'labs.tools.title': 'Developer tools',
    'labs.ids.title': 'Show ids and paths',
    'labs.ids.path': 'Path:',
    'labs.ids.none': 'No log ids yet.',
    'labs.debug.title': 'Debug panel',
    'labs.debug.copy': 'Copy state',
    'labs.log.title': 'Console log',
    'labs.log.all': 'All',
    'labs.log.clear': 'Clear',
    'labs.log.copy': 'Copy',
    'labs.log.empty': 'No entries yet.',
    'labs.copied': 'Copied.',
  },
);

export const { useT: useLabsT } = createI18n(labsMessages);
