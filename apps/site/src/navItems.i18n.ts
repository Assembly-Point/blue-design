/**
 * navItems.i18n.ts: the labels and search words of the side menu, in French (the source) and English.
 *
 * Where it lives: apps/site/src. Read by nav.tsx (side panel), demoPages.ts (example screens) and Layout.tsx (command palette).
 * Problem: the menu names every example screen and every section, and the command palette must find the same pages
 * from words people actually type, in either language ("kanban" finds the board screen).
 * What it does: one `Nav.<Id>.Label` per entry, and a comma separated `Nav.<Id>.Keywords` for the example screens.
 * Labels name the component or pattern a screen shows (Node graph, Issue tracker), never the sample data it
 * happens to use (blueberries). The keywords keep the sample-data words, so searching "pests" still finds it.
 * Gotcha: keep both languages on the same keys (navI18n.test.ts checks it). Brand names are not translated.
 */
import { defineMessages, translate } from '@blue-design/i18n';

export const navItemMessages = defineMessages(
  {
    'Nav.Brand.Label': 'Blue Design',
    'Nav.Farm.Group.Label': 'Écrans',
    'Nav.Design.Group.Label': 'Référence',
    'Nav.Home.Label': 'Accueil',
    'Nav.Home.Keywords': 'accueil, vue d’ensemble, tableau de bord, home, overview, dashboard',
    'Nav.Section.Grow.Label': 'Saisie et vues',
    'Nav.Section.Harvest.Label': 'Données',
    'Nav.Section.Office.Label': 'Applications',
    'Nav.Section.Play.Label': 'Médias et jeux',
    'Nav.Section.Layers.Label': 'Système de design',
    'Nav.Section.Docs.Label': 'Documentation',
    'Nav.Menu.Label': 'Menu principal',
    'Nav.Controls.Label': 'Réglages rapides',
    'Nav.Onboarding.Label': 'Visite de bienvenue',
    'Nav.About.Overview.Label': 'Présentation',
    'Nav.Short.Home.Label': 'Accueil',
    'Nav.Short.Scene.Label': '3D',
    'Nav.Short.Data.Label': 'Données',
    'Nav.Short.Mail.Label': 'Courriel',
    'Nav.Operations.Label': 'Boutons et formulaires',
    'Nav.Operations.Keywords':
      'boutons, formulaires, composants, champs, buttons, forms, controls, components, fields',
    'Nav.Orchard.Label': 'Scène 3D et carte',
    'Nav.Orchard.Keywords':
      '3d, carte, rendement, buissons, plants, verger, orchard, map, yield, bush, plants',
    'Nav.Irrigation.Label': 'Graphe de nœuds',
    'Nav.Irrigation.Keywords': 'graphe, eau, tuyaux, nœuds, irrigation, graph, water, pipes, nodes',
    'Nav.Scanner.Label': 'Caméra et vision',
    'Nav.Scanner.Keywords':
      'caméra, photo, maladie, plantes, feuille, camera, leaf, disease, plants, scanner',
    'Nav.NewField.Label': 'Assistant pas à pas',
    'Nav.NewField.Keywords':
      'assistant, plantation, planter, wizard, planting, new field, nouveau champ, étapes, steps',
    'Nav.Harvest.Label': 'Progression',
    'Nav.Harvest.Keywords':
      'cueillette, avancement, barre, récolte, picking, progress, bar, harvest',
    'Nav.Kitchen.Label': 'Tables et kanban',
    'Nav.Kitchen.Keywords':
      'tartes, tableaux, kanban, gantt, calendrier, tâches, cuisine, pies, tables, board, calendar, tasks, kitchen',
    'Nav.Recipes.Label': 'Pagination',
    'Nav.Recipes.Keywords': 'tartes, pages, livre, recettes, pies, recipes, book, pager',
    'Nav.Yields.Label': 'Tableur',
    'Nav.Yields.Keywords':
      'tableur, formules, rendement, chiffrier, sheets, spreadsheet, formulas, yield',
    'Nav.Picking.Label': 'Liste hors ligne',
    'Nav.Picking.Keywords':
      'liste, synchronisation, hors ligne, cueillette, list, sync, offline, picking',
    'Nav.Buyers.Label': 'Courriel',
    'Nav.Buyers.Keywords':
      'gmail, courriel, commandes, acheteurs, email, mail, orders, buyers, inbox',
    'Nav.PlantingLog.Label': 'Historique Git',
    'Nav.PlantingLog.Keywords':
      'github, commits, historique, plantation, journal, history, planting, log, git',
    'Nav.Pests.Label': 'Suivi de tickets',
    'Nav.Pests.Keywords':
      'tickets, bogues, insectes, ravageurs, maladies, issues, bugs, pests, diseases',
    'Nav.Sage.Label': 'Assistant IA',
    'Nav.Sage.Keywords': 'assistant, ia, questions, clavardage, sage, ai, chat',
    'Nav.Journal.Label': 'Documents',
    'Nav.Journal.Keywords': 'documents, notes, éditeur, journal, docs, notes, editor',
    'Nav.Share.Label': 'Vues partagées',
    'Nav.Share.Keywords':
      'partager, lien public, avancement, tâches, projets, share, public link, progress, tasks, projects',
    'Nav.Profile.Label': 'Réglages de compte',
    'Nav.Profile.Keywords': 'réglages, profil, compte, ferme, settings, profile, account, farm',
    'Nav.Soundscapes.Label': 'Sons et ambiances',
    'Nav.Soundscapes.Keywords': 'audio, abeilles, pluie, vent, bees, rain, wind, sound',
    'Nav.Photos.Label': 'Galerie et zoom',
    'Nav.Photos.Keywords': 'image, zoom, galerie, lightbox, image, gallery, photos',
    'Nav.Grading.Label': 'Visionneuse d’image',
    'Nav.Grading.Keywords': 'visionneuse, couches, ocr, calibrage, viewer, layers, image, grading',
    'Nav.Chess.Label': 'Échiquier',
    'Nav.Chess.Keywords': 'échiquier, jeu, chess, board, game',
    'Nav.Game.Label': 'Moteur de jeu',
    'Nav.Game.Keywords': 'jeu, moteur, scène, verger, game, engine, scene, mini unity',
    'Nav.Phone.Label': 'Coque mobile',
    'Nav.Phone.Keywords': 'barre du bas, pastilles, téléphone, bottom bar, badges, shell, phone',
    'Nav.Devices.Label': 'Entrées et capteurs',
    'Nav.Devices.Keywords':
      'entrées, clavier, souris, tactile, stylet, manette, capteurs, inputs, keyboard, mouse, touch, pen, gamepad, sensors',
  },
  {
    'Nav.Brand.Label': 'Blue Design',
    'Nav.Farm.Group.Label': 'Screens',
    'Nav.Design.Group.Label': 'Reference',
    'Nav.Home.Label': 'Home',
    'Nav.Home.Keywords': 'accueil, vue d’ensemble, tableau de bord, home, overview, dashboard',
    'Nav.Section.Grow.Label': 'Input and views',
    'Nav.Section.Harvest.Label': 'Data',
    'Nav.Section.Office.Label': 'Apps',
    'Nav.Section.Play.Label': 'Media and games',
    'Nav.Section.Layers.Label': 'Design system',
    'Nav.Section.Docs.Label': 'Documentation',
    'Nav.Menu.Label': 'Main menu',
    'Nav.Controls.Label': 'Quick settings',
    'Nav.Onboarding.Label': 'Welcome tour',
    'Nav.About.Overview.Label': 'Overview',
    'Nav.Short.Home.Label': 'Home',
    'Nav.Short.Scene.Label': '3D',
    'Nav.Short.Data.Label': 'Data',
    'Nav.Short.Mail.Label': 'Mail',
    'Nav.Operations.Label': 'Buttons and forms',
    'Nav.Operations.Keywords':
      'boutons, formulaires, composants, champs, buttons, forms, controls, components, fields',
    'Nav.Orchard.Label': '3D scene and map',
    'Nav.Orchard.Keywords':
      '3d, carte, rendement, buissons, plants, verger, orchard, map, yield, bush, plants',
    'Nav.Irrigation.Label': 'Node graph',
    'Nav.Irrigation.Keywords': 'graphe, eau, tuyaux, nœuds, irrigation, graph, water, pipes, nodes',
    'Nav.Scanner.Label': 'Camera and vision',
    'Nav.Scanner.Keywords':
      'caméra, photo, maladie, plantes, feuille, camera, leaf, disease, plants, scanner',
    'Nav.NewField.Label': 'Step wizard',
    'Nav.NewField.Keywords':
      'assistant, plantation, planter, wizard, planting, new field, nouveau champ, étapes, steps',
    'Nav.Harvest.Label': 'Progress',
    'Nav.Harvest.Keywords':
      'cueillette, avancement, barre, récolte, picking, progress, bar, harvest',
    'Nav.Kitchen.Label': 'Tables and kanban',
    'Nav.Kitchen.Keywords':
      'tartes, tableaux, kanban, gantt, calendrier, tâches, cuisine, pies, tables, board, calendar, tasks, kitchen',
    'Nav.Recipes.Label': 'Pager',
    'Nav.Recipes.Keywords': 'tartes, pages, livre, recettes, pies, recipes, book, pager',
    'Nav.Yields.Label': 'Spreadsheet',
    'Nav.Yields.Keywords':
      'tableur, formules, rendement, chiffrier, sheets, spreadsheet, formulas, yield',
    'Nav.Picking.Label': 'Offline list',
    'Nav.Picking.Keywords':
      'liste, synchronisation, hors ligne, cueillette, list, sync, offline, picking',
    'Nav.Buyers.Label': 'Mail',
    'Nav.Buyers.Keywords':
      'gmail, courriel, commandes, acheteurs, email, mail, orders, buyers, inbox',
    'Nav.PlantingLog.Label': 'Git history',
    'Nav.PlantingLog.Keywords':
      'github, commits, historique, plantation, journal, history, planting, log, git',
    'Nav.Pests.Label': 'Issue tracker',
    'Nav.Pests.Keywords':
      'tickets, bogues, insectes, ravageurs, maladies, issues, bugs, pests, diseases',
    'Nav.Sage.Label': 'AI assistant',
    'Nav.Sage.Keywords': 'assistant, ia, questions, clavardage, sage, ai, chat',
    'Nav.Journal.Label': 'Documents',
    'Nav.Journal.Keywords': 'documents, notes, éditeur, journal, docs, notes, editor',
    'Nav.Share.Label': 'Shared views',
    'Nav.Share.Keywords':
      'partager, lien public, avancement, tâches, projets, share, public link, progress, tasks, projects',
    'Nav.Profile.Label': 'Account settings',
    'Nav.Profile.Keywords': 'réglages, profil, compte, ferme, settings, profile, account, farm',
    'Nav.Soundscapes.Label': 'Sound and ambience',
    'Nav.Soundscapes.Keywords': 'audio, abeilles, pluie, vent, bees, rain, wind, sound',
    'Nav.Photos.Label': 'Gallery and zoom',
    'Nav.Photos.Keywords': 'image, zoom, galerie, lightbox, image, gallery, photos',
    'Nav.Grading.Label': 'Image viewer',
    'Nav.Grading.Keywords': 'visionneuse, couches, ocr, calibrage, viewer, layers, image, grading',
    'Nav.Chess.Label': 'Chess board',
    'Nav.Chess.Keywords': 'échiquier, jeu, chess, board, game',
    'Nav.Game.Label': 'Game engine',
    'Nav.Game.Keywords': 'jeu, moteur, scène, verger, game, engine, scene, mini unity',
    'Nav.Phone.Label': 'Mobile shell',
    'Nav.Phone.Keywords': 'barre du bas, pastilles, téléphone, bottom bar, badges, shell, phone',
    'Nav.Devices.Label': 'Inputs and sensors',
    'Nav.Devices.Keywords':
      'entrées, clavier, souris, tactile, stylet, manette, capteurs, inputs, keyboard, mouse, touch, pen, gamepad, sensors',
  },
);

export type NavItemKey = keyof typeof navItemMessages.fr;

/** A menu label or keyword string in one language. */
export const navText = (lang: 'fr' | 'en', key: NavItemKey): string =>
  translate(navItemMessages, lang, key);
