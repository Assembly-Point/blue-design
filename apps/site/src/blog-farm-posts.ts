/**
 * blog-farm-posts.ts: the six posts of the Blue Design blog, release notes and how-tos about the design system.
 *
 * Where it lives: apps/site/src. Merged into SITE_POSTS by blog-posts.ts, which the blog page, the post
 * page, the RSS feed and the static build all read.
 * Problem: the blog must read like the blog of a real design system, and its numbers must agree with the
 * dashboard and the tables. So every figure comes from farm/domain.ts (the made-up blueberry farm that
 * supplies the sample data) through blog-stats.ts.
 * What it does: one SitePost per post (French is the source, English follows the same paragraphs).
 * A body line that starts with "- " is a list item; blog-body.ts groups those for display.
 * Gotcha: a new post also needs its route in scripts/routes.mjs and its card copy in packages/meta
 * share-pages.ts, or the route tests fail.
 */

import type { SitePost } from './blog-posts';
import { cad, num, SEASON, topFields } from './blog-stats';
import { FARM } from './farm/domain';

const [first, second, third] = topFields(3);
const margin = SEASON.pieRevenueCad - SEASON.pieCostCad;
const hectares = (lang: 'fr' | 'en') =>
  lang === 'fr' ? String(SEASON.hectares).replace('.', ',') : String(SEASON.hectares);

export const FARM_POSTS: SitePost[] = [
  {
    slug: 'welcome',
    date: '2026-12-17',
    tags: ['announcement'],
    text: {
      fr: {
        title: 'Bienvenue sur le blogue de Blue Design',
        summary:
          'Notes de version, guides pratiques et nouvelles du système Blue Design, du plus récent au plus ancien.',
        body: [
          `Blue Design est le système de design des applications Assembly Point : des éléments, des composants, des jetons, un wiki et un éditeur visuel. Pour montrer chaque composant en situation, les écrans de ce site s’appuient sur des données fictives : ${FARM.name}, une bleuetière de ${hectares('fr')} hectares près de ${FARM.town.split(',')[0]}, fondée en ${FARM.founded}.`,
          'Ce blogue publie deux sortes de billets : des notes de version, quand le système change, et des guides pratiques, qui montrent comment concevoir un écran avec les composants (états, densité, clavier, mobile, thèmes). Les billets sont écrits dans le système lui-même, ce qui est la seule façon honnête de vérifier qu’il tient la route.',
          'Le flux RSS de cette page vous permet de suivre les nouveaux billets dans votre lecteur.',
        ],
      },
      en: {
        title: 'Welcome to the Blue Design blog',
        summary: 'Release notes, how-tos and news from the Blue Design system, newest first.',
        body: [
          `Blue Design is the design system behind every Assembly Point app: elements, components, tokens, a wiki and a visual editor. To show each component in context, the screens of this site use fictional data: ${FARM.name}, a ${hectares('en')} hectare blueberry farm near ${FARM.town.split(',')[0]}, founded in ${FARM.founded}.`,
          'This blog publishes two kinds of posts: release notes, when the system changes, and how-tos, which show how to design a screen with the components (states, density, keyboard, mobile, themes). The posts are written in the system itself, which is the only honest way to check that it holds up.',
          'The RSS feed on this page lets you follow new posts in your reader.',
        ],
      },
    },
  },
  {
    slug: 'bleuet-1-0',
    date: '2026-11-12',
    tags: ['release'],
    text: {
      fr: {
        title: 'Blue Design 1.0 : DataTable, Kanban, Wizard et mode hors ligne',
        summary:
          'Notes de version : les nouveaux composants, et ce qu’ils changent quand on conçoit un écran.',
        body: [
          'La version 1.0 est en ligne. Voici ce qui change, composant par composant, parce qu’un système qui montre ses pièces est plus facile à réparer.',
          '- Nouveau : la table de données (DataTable). Tri, regroupement, modification sur place et colonnes mémorisées. Exemple : six recettes de tartes, du chausson de poche à la tarte à l’érable.',
          '- Nouveau : le tableau kanban (Kanban). Une colonne par étape sur ordinateur, un onglet par colonne sur téléphone. Exemple : la carte de Biscuit y est déjà.',
          '- Nouveau : l’assistant (Wizard). Quatre étapes qu’on peut quitter et reprendre. Exemple : le champ, la variété, l’acidité du sol et les rangs d’une plantation.',
          '- Nouveau : le mode hors ligne. Une liste fonctionne sans signal et se synchronise au retour du réseau. Exemple : la cueillette au fond de la terre.',
          '- Nouveau : les scènes 3D. Un arbuste, un rang, la carte des champs extrudée selon le rendement. La qualité baisse toute seule sur un appareil faible.',
          '- Nouveau : la lentille de conception. Un bouton du menu entoure chaque composant d’un trait pointillé et de son nom.',
          '- Corrigé : le menu de gauche. Il se replie, se redimensionne, se fouille et tient sur un téléphone.',
          'Les données de ces exemples sont fictives (une bleuetière).',
        ],
      },
      en: {
        title: 'Blue Design 1.0: DataTable, Kanban, Wizard and offline mode',
        summary:
          'Release notes: the new components, and what they change when you design a screen.',
        body: [
          'Version 1.0 is live. Here is what changes, component by component, because a system that shows its parts is easier to repair.',
          '- New: the data table (DataTable). Sorting, grouping, inline editing and remembered columns. Example: six pie recipes, from the hand pie to the maple pie.',
          '- New: the kanban board (Kanban). One column per stage on a computer, one tab per column on a phone. Example: Biscuit’s card is already on it.',
          '- New: the wizard (Wizard). Four steps you can leave and resume. Example: the field, variety, soil acidity and rows of a planting.',
          '- New: offline mode. A list works with no signal and syncs when the network returns. Example: picking in the back forty.',
          '- New: 3D scenes. One bush, one row, the field map extruded by yield. Quality drops on its own on a weak device.',
          '- New: the design lens. A menu button outlines every component in a dashed line with its name.',
          '- Fixed: the left menu. It collapses, resizes, searches and fits on a phone.',
          'The data in these examples is fictional (a blueberry farm).',
        ],
      },
    },
  },
  {
    slug: 'we-replaced-the-spreadsheet',
    date: '2026-10-08',
    tags: ['release', 'dogfooding'],
    text: {
      fr: {
        title:
          'Choisir le bon composant : de la feuille de calcul à DataTable, Kanban, Gantt, Documents et MindMap',
        summary:
          'Comment remplacer un fichier recolte_FINAL_v7_vrai.xlsx par cinq composants : une table, un tableau, un diagramme de Gantt, un document et une carte mentale.',
        body: [
          'Point de départ de l’exemple : une feuille de calcul de 11 onglets (recolte_FINAL_v7_vrai.xlsx) et une cellule rouge dont personne ne se rappelait la raison. Elle ne se synchronise pas hors ligne, ne dit pas qui a changé quoi et plante quand on trie sur un téléphone.',
          'Chaque onglet devient un composant du système Blue Design, et le choix n’a rien d’arbitraire. Des recettes de tartes et leurs coûts : un DataTable, triable, groupable, modifiable sur place. Des tâches : un Kanban, avec une vue en onglets pour le téléphone. Un calendrier de récolte : un Gantt. Un journal de champ : un Documents. Un plan de ferme : une MindMap.',
          'La documentation de ces composants est écrite avec eux. La page Composants affiche le DataTable, et le DataTable affiche des tartes. La lentille de conception entoure chaque composant d’un trait pointillé et de son nom, avec un lien vers sa fiche. On voit donc le système travailler, au lieu de le croire sur parole.',
          'La migration de l’exemple a pris un mois, surtout à nommer des choses. Le plus long a été de décider où classer une tarte crumble à l’avoine : colonne Variété ou colonne Pâte (réponse : la colonne Nom, avec une étiquette). Les 11 onglets sont archivés en lecture seule.',
          'Pour repartir avec vos données, un clic suffit : Paramètres, Données, Exporter.',
        ],
      },
      en: {
        title:
          'Pick the right component: from spreadsheet to DataTable, Kanban, Gantt, Documents and MindMap',
        summary:
          'How to replace a file called recolte_FINAL_v7_vrai.xlsx with five components: a table, a board, a Gantt chart, a document and a mind map.',
        body: [
          'The example starts from a spreadsheet with 11 tabs (recolte_FINAL_v7_vrai.xlsx) and one red cell nobody remembered the reason for. It does not sync offline, does not say who changed what, and crashes when you sort on a phone.',
          'Each tab becomes a Blue Design component, and the choice is not arbitrary. Pie recipes and their costs: a DataTable, sortable, groupable, editable in place. Tasks: a Kanban, with a tabbed view for the phone. The harvest calendar: a Gantt. The field journal: a Documents. The farm plan: a MindMap.',
          'The documentation for these components is written with them. The Components page shows the DataTable, and the DataTable shows pies. The design lens outlines every component in a dashed line with its name and a link to its page. You see the system working instead of taking it on faith.',
          'The migration of the example took a month, mostly spent naming things. The longest part was deciding where an oat crumble pie belongs: the Variety column or the Crust column (answer: the Name column, with a label). The 11 tabs are archived read-only.',
          'To leave with your data, one click does it: Settings, Data, Export.',
        ],
      },
    },
  },
  {
    slug: 'harvest-2026',
    date: '2026-09-21',
    tags: ['harvest', 'field-notes'],
    text: {
      fr: {
        title: 'Tableau de bord : afficher des chiffres avec leur source',
        summary: `Un tableau de bord d’exemple : ${hectares('fr')} hectares, ${num(SEASON.bushes, 'fr')} arbustes, environ ${num(SEASON.estimatedKg, 'fr')} kg estimés et ${num(SEASON.piesBaked, 'fr')} tartes cuites. Ce que l’écran compte, et ce qu’il ne sait pas encore.`,
        body: [
          'Les chiffres ci-dessous sont ceux du tableau de bord de démonstration (données fictives : la récolte 2026 d’une bleuetière, finie au Champ du Ruisseau et à la Butte à Gilles, bien avancée ailleurs). Chacun s’affiche avec sa provenance, parce qu’un chiffre sans source n’est qu’une opinion.',
          `Superficie : ${hectares('fr')} hectares répartis sur 6 champs, dont ${SEASON.fieldCount} plantés, pour ${num(SEASON.bushes, 'fr')} arbustes. Poids : environ ${num(SEASON.estimatedKg, 'fr')} kg. C’est un calcul (le nombre d’arbustes multiplié par le rendement de la variété), pas une pesée. Le poids réel viendra des bordereaux de la coopérative et remplacera l’estimation en fin de saison.`,
          `Les trois champs qui portent la saison : ${first?.name}, ${num(first?.kg ?? 0, 'fr')} kg; ${second?.name}, ${num(second?.kg ?? 0, 'fr')} kg; ${third?.name}, ${num(third?.kg ?? 0, 'fr')} kg. La Sauvage, la parcelle de bleuets sauvages de 1,2 hectare, n’est ni plantée ni comptée : elle se repose.`,
          `Les tartes : ${num(SEASON.piesBaked, 'fr')} cuites, ${num(SEASON.berriesInPiesKg, 'fr')} kg de baies utilisées, ${cad(SEASON.pieRevenueCad, 'fr')} de ventes pour ${cad(SEASON.pieCostCad, 'fr')} de coûts, soit ${cad(margin, 'fr')} de marge. La tarte à croisillons et la tarte à l’érable se partagent la meilleure note (4,9 sur 5). Le chausson de poche, lui, gagne au volume : 940 cuits.`,
          `Les acheteurs : la coopérative, le marché, l’auberge et Confitures Marguerite prennent ensemble environ ${num(SEASON.buyerKgPerWeek, 'fr')} kg par semaine en pointe.`,
          'Ce que l’écran ne sait pas encore : la perte au tri et le poids exact par champ. Chaque inconnue a un champ vide dans l’application, et un champ vide est affiché comme tel (état vide), jamais rempli de zéros.',
        ],
      },
      en: {
        title: 'Dashboard: show numbers with their source',
        summary: `A sample dashboard: ${hectares('en')} hectares, ${num(SEASON.bushes, 'en')} bushes, about ${num(SEASON.estimatedKg, 'en')} kg estimated and ${num(SEASON.piesBaked, 'en')} pies baked. What the screen counts, and what it does not know yet.`,
        body: [
          'The numbers below are the ones on the demo dashboard (fictional data: the 2026 harvest of a blueberry farm, done at Champ du Ruisseau and Butte à Gilles, and well along elsewhere). Each one is shown with where it comes from, because a number without a source is only an opinion.',
          `Area: ${hectares('en')} hectares over 6 fields, ${SEASON.fieldCount} of them planted, with ${num(SEASON.bushes, 'en')} bushes. Weight: about ${num(SEASON.estimatedKg, 'en')} kg. That is a calculation (bush count times the variety’s yield), not a weighing. The real weight will come from the co-op slips and replace the estimate at season’s end.`,
          `The three fields that carry the season: ${first?.name}, ${num(first?.kg ?? 0, 'en')} kg; ${second?.name}, ${num(second?.kg ?? 0, 'en')} kg; ${third?.name}, ${num(third?.kg ?? 0, 'en')} kg. La Sauvage, the 1.2 hectare wild patch, is neither planted nor counted: it is resting.`,
          `The pies: ${num(SEASON.piesBaked, 'en')} baked, ${num(SEASON.berriesInPiesKg, 'en')} kg of berries used, ${cad(SEASON.pieRevenueCad, 'en')} in sales against ${cad(SEASON.pieCostCad, 'en')} in costs, a ${cad(margin, 'en')} margin. The lattice-top and the maple pie share the best rating (4.9 out of 5). The hand pie wins on volume: 940 baked.`,
          `The buyers: the co-op, the market, the inn and Confitures Marguerite together take about ${num(SEASON.buyerKgPerWeek, 'en')} kg a week at the peak.`,
          'What the screen does not know yet: sorting loss and the exact weight per field. Each unknown has an empty field in the app, and an empty field is shown as empty (the empty state), never filled with zeros.',
        ],
      },
    },
  },
  {
    slug: 'why-our-dog-is-our-qa',
    date: '2026-08-05',
    tags: ['dogfooding', 'field-notes'],
    text: {
      fr: {
        title: 'Dogfooding : tester le système avec ses propres écrans',
        summary:
          'Une règle : un composant n’est livré que s’il passe dans un écran réel. Un défaut ouvre un billet dans le tableau, colonne Révision.',
        body: [
          'Le dogfooding consiste à utiliser son propre produit. Avant chaque livraison, un échantillon est vérifié dans un écran réel. S’il passe, la version part. Sinon, un billet s’ouvre dans un tableau kanban, colonne Révision, et la version attend. Dans l’exemple du site, cette carte de contrôle de la qualité est assignée à Biscuit, un personnage fictif de la bleuetière, et elle ne se ferme jamais.',
          'Le protocole est volontairement simple : un échantillon par lot, jamais plus. La carte vit dans le Kanban, avec l’étiquette dogfooding, et revient chaque semaine.',
          'Exemple chiffré : 14 lots vérifiés, 13 acceptés, un refus. Le lot 7 contenait des baies touchées par la moniliose, un champignon qu’aucune des quatre personnes de l’équipe n’avait vu à l’œil nu. Le lot a été retiré, le Champ du Ruisseau inspecté, le problème réglé en une journée. C’est le meilleur test d’acceptation de l’exemple : il trouve ce que les tests écrits d’avance ne prévoient pas.',
          'La leçon vaut pour le logiciel. Les écrans du site sont bâtis avec Blue Design et servent tous les jours. Quand une table est lente, qu’un menu est mal placé ou qu’une alerte arrive en retard, on le voit avant tout le monde. Un composant qui ne passe pas ici n’est pas livré aux autres.',
          'La première règle du manuel dit la même chose, et elle est citée en haut de la page Documentation.',
        ],
      },
      en: {
        title: 'Dogfooding: test the system with its own screens',
        summary:
          'One rule: a component only ships if it works in a real screen. A defect opens a ticket on the board, in the Review column.',
        body: [
          'Dogfooding means using your own product. Before every release, a sample is checked in a real screen. If it passes, the release ships. If not, a ticket opens on a kanban board, in the Review column, and the release waits. In the site’s example, that quality-control card is assigned to Biscuit, a fictional character of the farm, and it never closes.',
          'The protocol is deliberately simple: one sample per batch, never more. The card lives on the Kanban, tagged dogfooding, and comes back every week.',
          'Worked example: 14 batches checked, 13 accepted, one refusal. Batch 7 held berries touched by mummy berry, a fungus none of the four people on the team had spotted with the naked eye. The batch was pulled, Champ du Ruisseau inspected, the problem fixed within a day. It is the best acceptance test in the example: it finds what tests written in advance do not expect.',
          'The lesson applies to software. The screens of the site are built with Blue Design and used every day. When a table is slow, a menu sits in the wrong place or an alert arrives late, you see it before anyone else. A component that fails here does not ship to others.',
          'The first rule of the handbook says the same thing, and it is quoted at the top of the Documentation page.',
        ],
      },
    },
  },
  {
    slug: 'frost-night',
    date: '2026-06-02',
    tags: ['field-notes', 'automations'],
    text: {
      fr: {
        title: 'Automatisations : un déclencheur, une condition, une action',
        summary:
          'Comment lire et bâtir une règle d’alerte, sur un exemple fictif : un capteur à −1,8 °C en pleine floraison, trois alertes et 2 300 arbustes.',
        body: [
          'Exemple (données fictives) : le 29 mai, vers 1 h 40, la Pointe Nord est en pleine floraison : 2 300 arbustes Northland sur 1,4 hectare, des milliers de fleurs ouvertes. Un gel de printemps à ce moment coûte une récolte. Le ciel est dégagé, ce qui maximise le risque.',
          'Trois alertes se suivent. À 1 h 12 : prévision sous zéro avant l’aube. À 1 h 40 : le capteur lit −1,8 °C à la hauteur des fleurs. À 1 h 46 : la plus utile, parce qu’elle dit quoi faire, démarrer l’irrigation par aspersion de la Pointe Nord. Un seul bouton, dans une fenêtre qui demande de confirmer le champ et la durée.',
          'L’eau qui gèle sur les fleurs dégage de la chaleur et garde le bourgeon à 0 °C, juste assez pour qu’il vive. Les gicleurs tournent jusqu’à 7 h 30. Au matin, les fleurs sont sous une gaine de glace, brillantes et en parfaite santé.',
          'Ces alertes sont une automatisation du système : un déclencheur (température sous 0 °C), une condition (champ en floraison), une action (avertir, puis proposer l’aspersion). Rien de caché : la règle se lit en une phrase, se met en pause d’un geste et se défait. Elle fonctionne aussi hors ligne : l’alerte est évaluée sur l’appareil de la personne de garde.',
          'Résultat : la Pointe Nord est à peu près intacte. La nuit a servi à régler le seuil d’alerte, qui était un peu trop timide.',
        ],
      },
      en: {
        title: 'Automations: a trigger, a condition, an action',
        summary:
          'How to read and build an alert rule, on a fictional example: a sensor at −1.8 °C in full bloom, three alerts and 2,300 bushes.',
        body: [
          'Example (fictional data): on May 29, around 1:40 am, Pointe Nord is in full bloom: 2,300 Northland bushes on 1.4 hectares, thousands of open flowers. A spring frost at this moment costs a harvest. The sky is clear, which maximises the risk.',
          'Three alerts follow one another. At 1:12: below-zero forecast before dawn. At 1:40: the sensor reads −1.8 °C at flower height. At 1:46: the most useful, because it says what to do, start the Pointe Nord sprinkler irrigation. One button, in a dialog that asks to confirm the field and the duration.',
          'Water freezing on blossoms releases heat and keeps the bud at 0 °C, just enough for it to live. The sprinklers run until 7:30. By morning the flowers sit in a sleeve of ice, shining and perfectly healthy.',
          'These alerts are an automation in the system: a trigger (temperature below 0 °C), a condition (field in bloom), an action (warn, then offer the sprinklers). Nothing hidden: the rule reads in one sentence, pauses with one gesture and undoes. It also works offline: the alert is evaluated on the on-call person’s device.',
          'Result: Pointe Nord is more or less intact. The night was used to tune the alert threshold, which was a little too shy.',
        ],
      },
    },
  },
];
