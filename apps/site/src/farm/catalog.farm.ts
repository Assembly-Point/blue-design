/**
 * catalog.farm.ts: the text of the dashboard composition demo (Dashboard.tsx and its widgets). French is the source.
 *
 * Where it lives: apps/site/src/farm. Not registered with registerCatalog on purpose (like labs.i18n.ts):
 * the registered-catalog list is a fixed test, and this file belongs to the dashboard only.
 * Gotcha: widget headings name the component or pattern first; the sample data (blueberry fields, task titles) comes from domain.ts as {fr, en} pairs and is not repeated here.
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

export const farmMessages = defineMessages(
  {
    'Site.Farm.Dashboard.Label': 'Composition de tableau de bord',
    'Site.Farm.Dashboard.Source.Description':
      'Les données sont fictives (une bleuetière), arrêtées au 24 juillet à 6 h 30. La grille se réorganise selon la largeur, de la tuile au tableau, sans rien rogner.',

    'Site.Farm.Kpi.PickedToday.Label': 'Cueillis aujourd’hui',
    'Site.Farm.Kpi.PickedSeason.Label': 'Cueillis cette saison',
    'Site.Farm.Kpi.Pies.Label': 'Tartes cuites',
    'Site.Farm.Kpi.Revenue.Label': 'Revenus de la saison',
    'Site.Farm.Kpi.OpenTasks.Label': 'Tâches ouvertes',
    'Site.Farm.Kpi.OpenTasks.Detail': '{doing} en cours, {review} à réviser',
    'Site.Farm.Kpi.Unit.Kg': 'kg',

    'Site.Farm.Yield.Title': 'Graphique en barres\u00a0: rendement prévu par champ (kg)',
    'Site.Farm.Yield.Field.Label': '{field} ({variety})',
    'Site.Farm.Soil.Ph.Title': 'Graphique linéaire\u00a0: pH du sol, 14 derniers jours',
    'Site.Farm.Soil.Moisture.Title':
      'Graphique linéaire\u00a0: humidité du sol (%), 14 derniers jours',
    'Site.Farm.Soil.Moisture.Unit': '\u00a0%',

    'Site.Farm.Weather.Title': 'Alerte et sparkline\u00a0: météo et risque de gel',
    'Site.Farm.Weather.Hourly.Label': 'Température sur 24 heures',
    'Site.Farm.Weather.Today.Label': 'Aujourd’hui',
    'Site.Farm.Weather.Range.Label': 'Maximum {hi} °C, minimum {lo} °C',
    'Site.Farm.Weather.Rain.Label': 'Pluie : {mm} mm',
    'Site.Farm.Weather.Wind.Label': 'Vent : {kmh} km/h',
    'Site.Farm.Frost.Low.Label': 'Gel : faible',
    'Site.Farm.Frost.Watch.Label': 'Gel : à surveiller',
    'Site.Farm.Frost.High.Label': 'Gel : élevé',
    'Site.Farm.Frost.Low.Title': 'Aucun gel prévu cette semaine',
    'Site.Farm.Frost.Low.Description':
      'La nuit la plus fraîche sera de {lo} °C {day}. L’alarme de gel reste armée à {threshold} °C.',
    'Site.Farm.Frost.Watch.Title': 'Nuit fraîche {day} : {lo} °C',
    'Site.Farm.Frost.Watch.Description':
      'L’alarme de gel est armée à {threshold} °C. Gilles garde les gicleurs de la Pointe Nord prêts.',
    'Site.Farm.Frost.High.Title': 'Gel prévu {day} : {lo} °C',
    'Site.Farm.Frost.High.Description':
      'Allumez les gicleurs avant 22 h et couvrez les fleurs de la Pointe Nord.',

    'Site.Farm.Harvest.Title': 'Jauge de progression\u00a0: récolte de la saison',
    'Site.Farm.Harvest.Progress.Label': 'Récolte de la saison',
    'Site.Farm.Harvest.Total.Description': '{picked} sur {total} kg prévus',
    'Site.Farm.Harvest.Eta.Label': 'Fin prévue le {date}, à {rate} kg par jour',
    'Site.Farm.Harvest.Done.Label': 'Récolte terminée',
    'Site.Farm.Harvest.Percent.Label': '{pct}\u00a0%',
    'Site.Farm.Status.Dormant.Label': 'Dormant',
    'Site.Farm.Status.Flowering.Label': 'En fleurs',
    'Site.Farm.Status.Fruiting.Label': 'En fruits',
    'Site.Farm.Status.Harvesting.Label': 'En récolte',
    'Site.Farm.Status.Resting.Label': 'En repos',

    'Site.Farm.Tasks.Title': 'Table de données\u00a0: prochaines tâches',
    'Site.Farm.Tasks.Task.Label': 'Tâche',
    'Site.Farm.Tasks.Owner.Label': 'Responsable',
    'Site.Farm.Tasks.Start.Label': 'Début',
    'Site.Farm.Tasks.Stage.Label': 'Étape',
    'Site.Farm.Tasks.Empty': 'Aucune tâche ouverte. C’est l’état vide de la table.',
    'Site.Farm.Stage.Backlog.Label': 'En attente',
    'Site.Farm.Stage.Todo.Label': 'À faire',
    'Site.Farm.Stage.Doing.Label': 'En cours',
    'Site.Farm.Stage.Review.Label': 'À réviser',
    'Site.Farm.Stage.Done.Label': 'Terminé',

    'Site.Farm.Buyers.Title': 'Liste de barres\u00a0: acheteurs (kg par semaine)',
    'Site.Farm.Buyer.Label': '{name} ({kind})',
    'Site.Farm.BuyerKind.Coop.Label': 'coopérative',
    'Site.Farm.BuyerKind.Market.Label': 'marché',
    'Site.Farm.BuyerKind.Restaurant.Label': 'restaurant',
    'Site.Farm.BuyerKind.Jam.Label': 'confiturier',
  },
  {
    'Site.Farm.Dashboard.Label': 'Dashboard composition',
    'Site.Farm.Dashboard.Source.Description':
      'The data is fictional (a blueberry farm), as of July 24 at 6:30 a.m. The grid reflows with the width, from tile to table, without cropping anything.',

    'Site.Farm.Kpi.PickedToday.Label': 'Picked today',
    'Site.Farm.Kpi.PickedSeason.Label': 'Picked this season',
    'Site.Farm.Kpi.Pies.Label': 'Pies baked',
    'Site.Farm.Kpi.Revenue.Label': 'Season revenue',
    'Site.Farm.Kpi.OpenTasks.Label': 'Open tasks',
    'Site.Farm.Kpi.OpenTasks.Detail': '{doing} in progress, {review} to review',
    'Site.Farm.Kpi.Unit.Kg': 'kg',

    'Site.Farm.Yield.Title': 'Bar chart: forecast yield by field (kg)',
    'Site.Farm.Yield.Field.Label': '{field} ({variety})',
    'Site.Farm.Soil.Ph.Title': 'Line chart: soil pH, last 14 days',
    'Site.Farm.Soil.Moisture.Title': 'Line chart: soil moisture (%), last 14 days',
    'Site.Farm.Soil.Moisture.Unit': '%',

    'Site.Farm.Weather.Title': 'Alert and sparkline: weather and frost risk',
    'Site.Farm.Weather.Hourly.Label': 'Temperature over 24 hours',
    'Site.Farm.Weather.Today.Label': 'Today',
    'Site.Farm.Weather.Range.Label': 'High {hi} °C, low {lo} °C',
    'Site.Farm.Weather.Rain.Label': 'Rain: {mm} mm',
    'Site.Farm.Weather.Wind.Label': 'Wind: {kmh} km/h',
    'Site.Farm.Frost.Low.Label': 'Frost: low',
    'Site.Farm.Frost.Watch.Label': 'Frost: watch',
    'Site.Farm.Frost.High.Label': 'Frost: high',
    'Site.Farm.Frost.Low.Title': 'No frost expected this week',
    'Site.Farm.Frost.Low.Description':
      'The coldest night will be {lo} °C on {day}. The frost alarm stays armed at {threshold} °C.',
    'Site.Farm.Frost.Watch.Title': 'Cool night on {day}: {lo} °C',
    'Site.Farm.Frost.Watch.Description':
      'The frost alarm is armed at {threshold} °C. Gilles keeps the Pointe Nord sprinklers ready.',
    'Site.Farm.Frost.High.Title': 'Frost expected on {day}: {lo} °C',
    'Site.Farm.Frost.High.Description':
      'Start the sprinklers before 10 p.m. and cover the Pointe Nord blossoms.',

    'Site.Farm.Harvest.Title': 'Progress bar: season harvest',
    'Site.Farm.Harvest.Progress.Label': 'Season harvest',
    'Site.Farm.Harvest.Total.Description': '{picked} of {total} kg forecast',
    'Site.Farm.Harvest.Eta.Label': 'Expected to finish {date}, at {rate} kg a day',
    'Site.Farm.Harvest.Done.Label': 'Harvest finished',
    'Site.Farm.Harvest.Percent.Label': '{pct}%',
    'Site.Farm.Status.Dormant.Label': 'Dormant',
    'Site.Farm.Status.Flowering.Label': 'Flowering',
    'Site.Farm.Status.Fruiting.Label': 'Fruiting',
    'Site.Farm.Status.Harvesting.Label': 'Harvesting',
    'Site.Farm.Status.Resting.Label': 'Resting',

    'Site.Farm.Tasks.Title': 'Data table: next tasks',
    'Site.Farm.Tasks.Task.Label': 'Task',
    'Site.Farm.Tasks.Owner.Label': 'Owner',
    'Site.Farm.Tasks.Start.Label': 'Start',
    'Site.Farm.Tasks.Stage.Label': 'Stage',
    'Site.Farm.Tasks.Empty': 'No open tasks. This is the table’s empty state.',
    'Site.Farm.Stage.Backlog.Label': 'Backlog',
    'Site.Farm.Stage.Todo.Label': 'To do',
    'Site.Farm.Stage.Doing.Label': 'In progress',
    'Site.Farm.Stage.Review.Label': 'In review',
    'Site.Farm.Stage.Done.Label': 'Done',

    'Site.Farm.Buyers.Title': 'Bar list: buyers (kg per week)',
    'Site.Farm.Buyer.Label': '{name} ({kind})',
    'Site.Farm.BuyerKind.Coop.Label': 'co-op',
    'Site.Farm.BuyerKind.Market.Label': 'market',
    'Site.Farm.BuyerKind.Restaurant.Label': 'restaurant',
    'Site.Farm.BuyerKind.Jam.Label': 'jam maker',
  },
);

export const { useT: useFarmT } = createI18n(farmMessages);
