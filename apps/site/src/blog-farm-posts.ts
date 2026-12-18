/**
 * blog-farm-posts.ts: the six posts of the Bleuet blog, release notes and field notes of Ferme Bleuet.
 *
 * Where it lives: apps/site/src. Merged into SITE_POSTS by blog-posts.ts, which the blog page, the post
 * page, the RSS feed and the static build all read.
 * Problem: the blog must read like the blog of a real product, and its numbers must agree with the
 * dashboard and the tables. So every figure comes from farm/domain.ts through blog-stats.ts.
 * What it does: one SitePost per story (French is the source, English follows the same paragraphs).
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
        title: 'Bienvenue dans les notes de champ',
        summary:
          'Notes de version de Bleuet, carnet de la ferme et nouvelles du système Blue Design, du plus récent au plus ancien.',
        body: [
          `${FARM.name} cultive ${hectares('fr')} hectares de bleuets à ${FARM.town.split(',')[0]}, au Lac-Saint-Jean, depuis ${FARM.founded}. Depuis 2026, elle tient ses cahiers dans Bleuet, un outil fait avec Blue Design, le système que vous êtes en train de lire.`,
          'Ce blogue publie deux sortes de billets : des notes de version, quand l’outil change, et des notes de champ, quand la ferme nous apprend quelque chose. Les deux sont écrits dans l’outil lui-même, ce qui est la seule façon honnête de vérifier qu’il tient la route.',
          'Le flux RSS de cette page vous permet de suivre les nouveaux billets dans votre lecteur.',
        ],
      },
      en: {
        title: 'Welcome to the field notes',
        summary:
          'Release notes for Bleuet, the farm logbook and news from the Blue Design system, newest first.',
        body: [
          `${FARM.name} has grown ${hectares('en')} hectares of blueberries near ${FARM.town.split(',')[0]}, in Lac-Saint-Jean, since ${FARM.founded}. Since 2026 it keeps its books in Bleuet, a tool built with Blue Design, the system you are reading right now.`,
          'This blog publishes two kinds of posts: release notes, when the tool changes, and field notes, when the farm teaches us something. Both are written in the tool itself, which is the only honest way to check that it holds up.',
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
        title: 'Bleuet 1.0 : la table des tartes, l’assistant de plantation et le hors-ligne',
        summary:
          'Notes de version : ce qui change pour la ferme, et le composant Blue Design derrière chaque nouveauté.',
        body: [
          'Bleuet 1.0 est en ligne. Voici ce qui change, avec le composant Blue Design derrière chaque ligne, parce qu’un outil qui montre ses pièces est plus facile à réparer.',
          '- Nouveau : la table des tartes (DataTable). Tri, regroupement, modification sur place et colonnes mémorisées. Six recettes, du chausson de poche à la tarte à l’érable.',
          '- Nouveau : le tableau de la ferme (Kanban). Une colonne par étape sur ordinateur, un onglet par colonne sur téléphone. La carte de Biscuit y est déjà.',
          '- Nouveau : l’assistant de plantation (Wizard). Le champ, la variété, l’acidité du sol et les rangs, en quatre étapes qu’on peut quitter et reprendre.',
          '- Nouveau : la cueillette hors ligne. La liste fonctionne sans signal au fond de la terre et se synchronise au retour du réseau.',
          '- Nouveau : les scènes 3D de buissons. Un arbuste, un rang, la carte des champs extrudée selon le rendement. La qualité baisse toute seule sur un appareil faible.',
          '- Nouveau : la lentille de conception. Un bouton du menu entoure chaque composant d’un trait pointillé et de son nom.',
          '- Corrigé : le menu de gauche, qui n’était pas à la hauteur. Il se replie, se redimensionne, se fouille et tient sur un téléphone.',
          'Merci à Gilles, Marie-Ève, Noor et Wren, qui ont servi de cobayes. Biscuit a approuvé la version 1.0 à 16 h 05, en mangeant un bleuet. Une seule baie par version, comme le veut la règle.',
        ],
      },
      en: {
        title: 'Bleuet 1.0: the pie table, the planting wizard and offline picking',
        summary:
          'Release notes: what changes for the farm, and the Blue Design component behind each new thing.',
        body: [
          'Bleuet 1.0 is live. Here is what changes, with the Blue Design component behind each line, because a tool that shows its parts is easier to repair.',
          '- New: the pie table (DataTable). Sorting, grouping, inline editing and remembered columns. Six recipes, from the hand pie to the maple pie.',
          '- New: the farm board (Kanban). One column per stage on a computer, one tab per column on a phone. Biscuit’s card is already on it.',
          '- New: the planting wizard (Wizard). Field, variety, soil acidity and rows, in four steps you can leave and resume.',
          '- New: offline picking. The list works with no signal in the back forty and syncs when the network returns.',
          '- New: 3D bush scenes. One bush, one row, the field map extruded by yield. Quality drops on its own on a weak device.',
          '- New: the design lens. A menu button outlines every component in a dashed line with its name.',
          '- Fixed: the left menu, which was not up to the job. It collapses, resizes, searches and fits on a phone.',
          'Thanks to Gilles, Marie-Ève, Noor and Wren, who served as guinea pigs. Biscuit approved version 1.0 at 4:05 pm, by eating a blueberry. One berry per release, as the rule says.',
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
        title: 'On a remplacé le chiffrier par l’application qu’il documente',
        summary:
          'Le fichier s’appelait recolte_FINAL_v7_vrai.xlsx. Il est maintenant une table, un tableau et un document, tous faits avec les composants qu’on y décrit.',
        body: [
          'Pendant près de 30 ans, la ferme a vécu dans un chiffrier. Dans sa dernière version, il s’appelait recolte_FINAL_v7_vrai.xlsx, avait 11 onglets et une cellule rouge dont personne ne se rappelait la raison. Il a bien servi. Il ne se synchronise pas hors ligne, ne dit pas qui a changé quoi et plante quand on trie sur un téléphone, debout dans un champ.',
          'Chaque onglet est devenu un composant du système Blue Design, et le choix n’avait rien d’arbitraire. Les recettes de tartes et leurs coûts : un DataTable, triable, groupable, modifiable sur place. Les tâches : un Kanban, avec une vue en onglets pour le téléphone. Le calendrier de récolte : un Gantt. Le journal de champ : un Documents. Le plan de la ferme : une MindMap.',
          'Le détail méta qui nous plaît : la documentation de ces composants est écrite avec eux. La page Composants affiche le DataTable, et le DataTable affiche des tartes. La lentille de conception entoure chaque composant d’un trait pointillé et de son nom, avec un lien vers sa fiche. On voit donc le système travailler, au lieu de le croire sur parole.',
          'La migration a pris un mois, surtout à nommer des choses. Le plus long a été de décider si une tarte crumble à l’avoine appartient à la colonne Variété ou à la colonne Pâte (réponse : la colonne Nom, avec une étiquette). Les 11 onglets sont archivés en lecture seule, et la cellule rouge a été supprimée par un vote de 4 contre 1. Biscuit s’est abstenu.',
          'Et si un jour vous voulez repartir avec vos données, un clic suffit : Paramètres, Données, Exporter. La ferme reste à vous.',
        ],
      },
      en: {
        title: 'We replaced the spreadsheet with the app it documents',
        summary:
          'The file was called recolte_FINAL_v7_vrai.xlsx. It is now a table, a board and a document, all built with the components they describe.',
        body: [
          'For nearly 30 years the farm lived in a spreadsheet. In its last version it was called recolte_FINAL_v7_vrai.xlsx, had 11 tabs and one red cell nobody remembered the reason for. It served us well. It does not sync offline, does not say who changed what, and crashes when you sort on a phone, standing in a field.',
          'Each tab became a Blue Design component, and the choice was not arbitrary. Pie recipes and their costs: a DataTable, sortable, groupable, editable in place. Tasks: a Kanban, with a tabbed view for the phone. The harvest calendar: a Gantt. The field journal: a Documents. The farm plan: a MindMap.',
          'The meta detail we like: the documentation for these components is written with them. The Components page shows the DataTable, and the DataTable shows pies. The design lens outlines every component in a dashed line with its name and a link to its page. You see the system working instead of taking it on faith.',
          'The migration took a month, mostly spent naming things. The longest part was deciding whether an oat crumble pie belongs in the Variety column or the Crust column (answer: the Name column, with a label). The 11 tabs are archived read-only, and the red cell was deleted by a vote of 4 to 1. Biscuit abstained.',
          'And if you ever want to leave with your data, one click does it: Settings, Data, Export. The farm stays yours.',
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
        title: 'Récolte 2026 : les chiffres',
        summary: `${hectares('fr')} hectares, ${num(SEASON.bushes, 'fr')} arbustes, environ ${num(SEASON.estimatedKg, 'fr')} kg estimés et ${num(SEASON.piesBaked, 'fr')} tartes cuites. Ce que l’outil a compté, et ce qu’il ne sait pas encore.`,
        body: [
          'La récolte 2026 est finie au Champ du Ruisseau et à la Butte à Gilles, et bien avancée ailleurs. Voici les chiffres que Bleuet affiche au tableau de bord, avec leur provenance, parce qu’un chiffre sans source n’est qu’une opinion.',
          `Superficie : ${hectares('fr')} hectares répartis sur 6 champs, dont ${SEASON.fieldCount} plantés, pour ${num(SEASON.bushes, 'fr')} arbustes. Poids : environ ${num(SEASON.estimatedKg, 'fr')} kg. C’est un calcul (le nombre d’arbustes multiplié par le rendement de la variété), pas une pesée. Le poids réel viendra des bordereaux de la coopérative et remplacera l’estimation en fin de saison.`,
          `Les trois champs qui portent la saison : ${first?.name}, ${num(first?.kg ?? 0, 'fr')} kg; ${second?.name}, ${num(second?.kg ?? 0, 'fr')} kg; ${third?.name}, ${num(third?.kg ?? 0, 'fr')} kg. La Sauvage, notre parcelle de bleuets sauvages de 1,2 hectare, n’est ni plantée ni comptée : elle se repose.`,
          `Les tartes : ${num(SEASON.piesBaked, 'fr')} cuites, ${num(SEASON.berriesInPiesKg, 'fr')} kg de baies utilisées, ${cad(SEASON.pieRevenueCad, 'fr')} de ventes pour ${cad(SEASON.pieCostCad, 'fr')} de coûts, soit ${cad(margin, 'fr')} de marge. La tarte à croisillons et la tarte à l’érable se partagent la meilleure note (4,9 sur 5). Le chausson de poche, lui, gagne au volume : 940 cuits.`,
          `Les acheteurs : la coopérative, le marché, l’auberge et Confitures Marguerite prennent ensemble environ ${num(SEASON.buyerKgPerWeek, 'fr')} kg par semaine en pointe.`,
          'Ce qu’on ne sait pas encore : la perte au tri, le poids exact par champ et le nombre de baies que Biscuit a goûtées en cachette. Chaque inconnue a un champ vide dans l’application, et un champ vide est affiché comme tel, jamais rempli de zéros.',
        ],
      },
      en: {
        title: 'Harvest 2026: the numbers',
        summary: `${hectares('en')} hectares, ${num(SEASON.bushes, 'en')} bushes, about ${num(SEASON.estimatedKg, 'en')} kg estimated and ${num(SEASON.piesBaked, 'en')} pies baked. What the tool counted, and what it does not know yet.`,
        body: [
          'The 2026 harvest is done at Champ du Ruisseau and Butte à Gilles, and well along elsewhere. Here are the numbers Bleuet shows on the dashboard, with where they come from, because a number without a source is only an opinion.',
          `Area: ${hectares('en')} hectares over 6 fields, ${SEASON.fieldCount} of them planted, with ${num(SEASON.bushes, 'en')} bushes. Weight: about ${num(SEASON.estimatedKg, 'en')} kg. That is a calculation (bush count times the variety’s yield), not a weighing. The real weight will come from the co-op slips and replace the estimate at season’s end.`,
          `The three fields that carry the season: ${first?.name}, ${num(first?.kg ?? 0, 'en')} kg; ${second?.name}, ${num(second?.kg ?? 0, 'en')} kg; ${third?.name}, ${num(third?.kg ?? 0, 'en')} kg. La Sauvage, our 1.2 hectare wild patch, is neither planted nor counted: it is resting.`,
          `The pies: ${num(SEASON.piesBaked, 'en')} baked, ${num(SEASON.berriesInPiesKg, 'en')} kg of berries used, ${cad(SEASON.pieRevenueCad, 'en')} in sales against ${cad(SEASON.pieCostCad, 'en')} in costs, a ${cad(margin, 'en')} margin. The lattice-top and the maple pie share the best rating (4.9 out of 5). The hand pie wins on volume: 940 baked.`,
          `The buyers: the co-op, the market, the inn and Confitures Marguerite together take about ${num(SEASON.buyerKgPerWeek, 'en')} kg a week at the peak.`,
          'What we do not know yet: sorting loss, the exact weight per field, and how many berries Biscuit tasted in secret. Each unknown has an empty field in the app, and an empty field is shown as empty, never filled with zeros.',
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
        title: 'Pourquoi notre chien est notre assurance qualité',
        summary:
          'Une baie par lot, un chien, une règle : si Biscuit la recrache, on ouvre un billet. Un été de dogfooding, au sens littéral.',
        body: [
          'Tout le monde dit qu’il faut manger sa propre nourriture pour chien (le dogfooding). Nous l’avons pris au pied de la lettre. Avant chaque expédition, une baie du lot est offerte à Biscuit, 4 ans, golden retriever et responsable de l’assurance qualité. S’il la mange en remuant la queue, le lot part. S’il la recrache, un billet s’ouvre dans le tableau de la ferme, colonne Révision, assigné à Biscuit, qui ne le fermera jamais.',
          'Le protocole est volontairement simple : une baie par lot, jamais plus. Les bleuets sont sans danger pour un chien en petite quantité, mais un chien ne devrait pas manger la production. La carte vit dans le Kanban, avec l’étiquette dogfooding, et revient chaque semaine.',
          'Bilan de l’été : 14 lots goûtés, 13 acceptés avec enthousiasme, un refus. Le lot 7, rejeté net, contenait des baies touchées par la moniliose, un champignon qu’aucun de nos quatre humains n’avait vu à l’œil nu. Le lot a été retiré, le Champ du Ruisseau inspecté, le problème réglé en une journée. C’est le meilleur test d’acceptation qu’on ait eu, et il travaille pour des biscuits.',
          'La leçon vaut pour le logiciel. Blue Design est utilisé par Bleuet, et Bleuet est utilisé tous les jours par une vraie ferme. Quand une table est lente, qu’un menu est mal placé ou qu’une alerte arrive en retard, on le sent avant tout le monde. Un composant qui ne passe pas chez nous n’est pas livré aux autres. Biscuit, lui, juge sur le goût.',
          'La première règle du manuel dit la même chose, et elle est citée en haut de la page Documentation.',
        ],
      },
      en: {
        title: 'Why our dog is our QA',
        summary:
          'One berry per batch, one dog, one rule: if Biscuit spits it out, we open a ticket. A summer of dogfooding, in the literal sense.',
        body: [
          'Everyone says you should eat your own dog food. We took it literally. Before every shipment, one berry from the batch is offered to Biscuit, 4, golden retriever and head of QA. If he eats it wagging his tail, the batch ships. If he spits it out, a ticket opens on the farm board, in the Review column, assigned to Biscuit, who will never close it.',
          'The protocol is deliberately simple: one berry per batch, never more. Blueberries are safe for a dog in small amounts, but a dog should not eat the crop. The card lives on the Kanban, tagged dogfooding, and comes back every week.',
          'Summer scorecard: 14 batches tasted, 13 accepted with enthusiasm, one refusal. Batch 7, rejected flat, held berries touched by mummy berry, a fungus none of our four humans had spotted with the naked eye. The batch was pulled, Champ du Ruisseau inspected, the problem fixed within a day. It is the best acceptance test we have had, and it works for biscuits.',
          'The lesson applies to software. Bleuet is built with Blue Design, and Bleuet is used every day by a real farm. When a table is slow, a menu sits in the wrong place or an alert arrives late, we feel it before anyone else. A component that fails here does not ship to others. Biscuit judges on taste.',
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
        title: 'Nuit de gel : comment les alertes ont sauvé la Pointe Nord',
        summary:
          'Le 29 mai, le capteur de la Pointe Nord a lu −1,8 °C en pleine floraison. Récit d’une nuit, de trois alertes et de 2 300 arbustes.',
        body: [
          'Le 29 mai, vers 1 h 40, la Pointe Nord était en pleine floraison : 2 300 arbustes Northland sur 1,4 hectare, des milliers de fleurs ouvertes. C’est le moment exact où un gel de printemps coûte une récolte. Le ciel était dégagé, ce qui, au Lac-Saint-Jean, est une façon polie d’annoncer du trouble.',
          'À 1 h 12, la première alerte a sonné : prévision sous zéro avant l’aube. À 1 h 40, la deuxième : le capteur lisait −1,8 °C à la hauteur des fleurs. La troisième, à 1 h 46, était la plus utile, parce qu’elle disait quoi faire : démarrer l’irrigation par aspersion de la Pointe Nord. Noor a appuyé sur un seul bouton, dans une fenêtre qui demandait de confirmer le champ et la durée.',
          'L’eau qui gèle sur les fleurs dégage de la chaleur et garde le bourgeon à 0 °C, juste assez pour qu’il vive. Les gicleurs ont tourné jusqu’à 7 h 30. Au matin, les fleurs étaient sous une gaine de glace, brillantes et en parfaite santé. Gilles a pris une photo, puis une autre, puis il a cessé de compter.',
          'Les alertes sont une automatisation du système : un déclencheur (température sous 0 °C), une condition (champ en floraison), une action (avertir, puis proposer l’aspersion). Rien de caché : la règle se lit en une phrase, se met en pause d’un geste et se défait. Elle fonctionne aussi hors ligne, parce que le signal du fond de la terre est ce qu’il est : l’alerte est évaluée sur le téléphone de la personne de garde.',
          'Bilan : la Pointe Nord est à peu près intacte. On a profité de la nuit pour régler le seuil d’alerte, qui était un peu trop timide. Biscuit a aboyé à 1 h 52, sans rapport avec le gel, mais on l’a remercié quand même.',
        ],
      },
      en: {
        title: 'Frost night: how the alerts saved Pointe Nord',
        summary:
          'On May 29 the Pointe Nord sensor read −1.8 °C in full bloom. The story of one night, three alerts and 2,300 bushes.',
        body: [
          'On May 29, around 1:40 am, Pointe Nord was in full bloom: 2,300 Northland bushes on 1.4 hectares, thousands of open flowers. It is the exact moment when a spring frost costs a harvest. The sky was clear, which in Lac-Saint-Jean is a polite way of announcing trouble.',
          'At 1:12 the first alert rang: below-zero forecast before dawn. At 1:40 the second: the sensor read −1.8 °C at flower height. The third, at 1:46, was the most useful, because it said what to do: start the Pointe Nord sprinkler irrigation. Noor pressed one button, in a dialog that asked to confirm the field and the duration.',
          'Water freezing on blossoms releases heat and keeps the bud at 0 °C, just enough for it to live. The sprinklers ran until 7:30. By morning the flowers sat in a sleeve of ice, shining and perfectly healthy. Gilles took a photo, then another, then stopped counting.',
          'The alerts are an automation in the system: a trigger (temperature below 0 °C), a condition (field in bloom), an action (warn, then offer the sprinklers). Nothing hidden: the rule reads in one sentence, pauses with one gesture and undoes. It also works offline, because the signal in the back forty is what it is: the alert is evaluated on the on-call person’s phone.',
          'Result: Pointe Nord is more or less intact. We used the night to tune the alert threshold, which was a little too shy. Biscuit barked at 1:52, unrelated to the frost, but we thanked him anyway.',
        ],
      },
    },
  },
];
