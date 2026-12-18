import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

/**
 * The front page (/) of Bleuet and the particles page. French is the source.
 * The Site.Particles.* and Site.Motion.* keys belong to Particles.tsx and MotionRequiredBanner.tsx.
 */
export const landingMessages = registerCatalog(
  'site.landing',
  defineMessages(
    {
      'Site.Landing.Title': 'Bleuet',
      'Site.Landing.Tagline': 'L’outil pour cultiver le bleuet, du rang à la tarte.',
      'Site.Landing.Lead':
        'Suivez vos champs, vos cueillettes et vos fournées de tartes au même endroit. La liste de cueillette continue de fonctionner quand le réseau lâche, au fond du rang.',
      'Site.Landing.Eyebrow': '{farm}, {town} · depuis {year}',
      'Site.Landing.Open.Action': 'Ouvrir l’outil',
      'Site.Landing.System.Action': 'Voir le système de design',
      'Site.Landing.Facts.Label': 'La ferme en chiffres',
      'Site.Landing.Facts.Hectares': 'hectares',
      'Site.Landing.Facts.Fields': 'champs',
      'Site.Landing.Facts.Varieties': 'variétés',
      'Site.Landing.Facts.Pies': 'recettes de tarte',
      'Site.Landing.Live.Title': 'La vraie ferme, en direct',
      'Site.Landing.Live.Text':
        'Ce n’est pas une capture d’écran. Ce tableau de bord est celui de l’outil, dessiné par les mêmes composants que vous voyez dans le reste du site.',
      'Site.Landing.Built.Title': 'Comment c’est fait',
      'Site.Landing.Built.Text':
        'Bleuet n’a pas son propre kit : chaque pièce vient de Blue Design. Allumez la lentille de design pour voir chaque pièce nommée, directement sur la page.',
      'Site.Landing.Built.All.Action': 'Tous les composants',
      'Site.Landing.Built.DataTable': 'Le livre de recettes et la marge de chaque tarte.',
      'Site.Landing.Built.Kanban': 'Le tableau des tâches de la ferme, de « à faire » à « fait ».',
      'Site.Landing.Built.XYChart': 'Le pH du sol et l’humidité, saison après saison.',
      'Site.Landing.Built.Gantt': 'Le calendrier de la récolte et des fournées.',
      'Site.Landing.Built.Map2D': 'La carte des champs, colorée selon le rendement.',
      'Site.Landing.Built.Wizard': 'L’assistant pour planter un nouveau champ.',
      'Site.Landing.Dogfood.Title': 'Notre propre produit',
      'Site.Landing.Dogfood.Text':
        'Chez nous, utiliser son propre produit se prend au pied de la lettre. Biscuit, notre golden retriever et responsable de l’assurance qualité, goûte une baie de chaque lot avant l’expédition. Même règle pour le logiciel : Bleuet est bâti avec Blue Design, et la ferme roule sur Bleuet.',
      'Site.Landing.Dogfood.Action': 'Lire la règle numéro un',
      'Site.Landing.Features.Title': 'Ce que fait Bleuet',
      'Site.Landing.Feature.Fields.Title': 'Vos champs en 3D',
      'Site.Landing.Feature.Fields.Text':
        'Chaque champ, ses buissons et son rendement, sur une carte que l’on peut faire tourner.',
      'Site.Landing.Feature.Tasks.Title': 'Les tâches de la ferme',
      'Site.Landing.Feature.Tasks.Text':
        'Cueillette, irrigation, réparations : qui fait quoi, et où en est-on.',
      'Site.Landing.Feature.Pies.Title': 'L’atelier à tartes',
      'Site.Landing.Feature.Pies.Text':
        'Recettes, coût des ingrédients, marge et fournées au four, en tableaux triables.',
      'Site.Landing.Feature.Offline.Title': 'Sans réseau',
      'Site.Landing.Feature.Offline.Text':
        'La liste de cueillette s’écrit hors ligne et se synchronise au retour du signal.',
      'Site.Landing.Feature.Pests.Title': 'Ravageurs et maladies',
      'Site.Landing.Feature.Pests.Text':
        'Drosophile à ailes tachetées, moniliose : chaque signalement a son billet.',
      'Site.Landing.Feature.Buyers.Title': 'Acheteurs et commandes',
      'Site.Landing.Feature.Buyers.Text':
        'Une boîte de courriels qui regroupe les acheteurs, les marchés et les livraisons.',
      'Site.Particles.Title': 'Particules',
      'Site.Particles.Lead':
        'Un seul système pour tous les effets : local à une boîte ou sur tout l’écran, en rafale ou en ambiance continue. Choisissez-en un, puis cliquez sur la scène.',
      'Site.Particles.Amount': 'Intensité',
      'Site.Particles.Mood.Stop': 'Arrêter l’ambiance',
      'Site.Particles.Mood.Start': 'Garder l’ambiance',
      'Site.Particles.Screen.Action': 'Sur tout l’écran',
      'Site.Particles.Screen.Done': 'Fait',
      'Site.Motion.Banner.Title': 'Mouvement réduit activé sur cet appareil',
      'Site.Motion.Banner.Text':
        'Cette démo a besoin d’animation. Votre appareil demande de réduire les mouvements : les effets ne s’afficheront pas correctement ici.',
    },
    {
      'Site.Landing.Title': 'Bleuet',
      'Site.Landing.Tagline': 'The tool for growing blueberries, from row to pie.',
      'Site.Landing.Lead':
        'Follow your fields, your picking and your pie batches in one place. The picking list keeps working when the signal drops, deep in the rows.',
      'Site.Landing.Eyebrow': '{farm}, {town} · since {year}',
      'Site.Landing.Open.Action': 'Open the tool',
      'Site.Landing.System.Action': 'Explore the design system',
      'Site.Landing.Facts.Label': 'The farm in numbers',
      'Site.Landing.Facts.Hectares': 'hectares',
      'Site.Landing.Facts.Fields': 'fields',
      'Site.Landing.Facts.Varieties': 'varieties',
      'Site.Landing.Facts.Pies': 'pie recipes',
      'Site.Landing.Live.Title': 'The real farm, live',
      'Site.Landing.Live.Text':
        'This is not a screenshot. This dashboard is the one in the tool, drawn by the same components you see across the rest of the site.',
      'Site.Landing.Built.Title': 'How it is built',
      'Site.Landing.Built.Text':
        'Bleuet has no kit of its own: every piece comes from Blue Design. Switch on the design lens to see each piece named, right on the page.',
      'Site.Landing.Built.All.Action': 'All components',
      'Site.Landing.Built.DataTable': 'The recipe book and the margin of every pie.',
      'Site.Landing.Built.Kanban': 'The farm task board, from "to do" to "done".',
      'Site.Landing.Built.XYChart': 'Soil pH and moisture, season after season.',
      'Site.Landing.Built.Gantt': 'The harvest and bake calendar.',
      'Site.Landing.Built.Map2D': 'The field map, coloured by yield.',
      'Site.Landing.Built.Wizard': 'The assistant for planting a new field.',
      'Site.Landing.Dogfood.Title': 'Our own product',
      'Site.Landing.Dogfood.Text':
        'Here, using your own product is taken literally. Biscuit, our golden retriever and head of QA, tastes one berry from every batch before it ships. Same rule for the software: Bleuet is built with Blue Design, and the farm runs on Bleuet.',
      'Site.Landing.Dogfood.Action': 'Read rule number one',
      'Site.Landing.Features.Title': 'What Bleuet does',
      'Site.Landing.Feature.Fields.Title': 'Your fields in 3D',
      'Site.Landing.Feature.Fields.Text':
        'Every field, its bushes and its yield, on a map you can turn around.',
      'Site.Landing.Feature.Tasks.Title': 'Farm tasks',
      'Site.Landing.Feature.Tasks.Text':
        'Picking, irrigation, repairs: who does what, and where things stand.',
      'Site.Landing.Feature.Pies.Title': 'The pie workshop',
      'Site.Landing.Feature.Pies.Text':
        'Recipes, ingredient costs, margin and oven batches, in sortable tables.',
      'Site.Landing.Feature.Offline.Title': 'No signal needed',
      'Site.Landing.Feature.Offline.Text':
        'The picking list is written offline and syncs when the signal comes back.',
      'Site.Landing.Feature.Pests.Title': 'Pests and diseases',
      'Site.Landing.Feature.Pests.Text':
        'Spotted wing drosophila, mummy berry: every sighting gets its ticket.',
      'Site.Landing.Feature.Buyers.Title': 'Buyers and orders',
      'Site.Landing.Feature.Buyers.Text': 'One inbox for buyers, markets and deliveries.',
      'Site.Particles.Title': 'Particles',
      'Site.Particles.Lead':
        'One system for every effect: local to a box or over the whole screen, a burst or a continuous mood. Pick one, then click the stage.',
      'Site.Particles.Amount': 'Amount',
      'Site.Particles.Mood.Stop': 'Stop the mood',
      'Site.Particles.Mood.Start': 'Keep it going',
      'Site.Particles.Screen.Action': 'Over the whole screen',
      'Site.Particles.Screen.Done': 'Done',
      'Site.Motion.Banner.Title': 'Reduced motion is on for this device',
      'Site.Motion.Banner.Text':
        'This demo needs animation. Your device asks to reduce motion, so the effects will not render properly here.',
    },
  ),
);

export const { useT: useLandingT } = createI18n(landingMessages);
