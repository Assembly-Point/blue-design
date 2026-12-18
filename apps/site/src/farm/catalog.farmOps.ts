/**
 * catalog.farmOps.ts: the text of the status, incident history, settings history and system progress pages.
 * French is the source.
 *
 * Where it lives: apps/site/src/farm. Not registered with registerCatalog on purpose (see catalog.farm.ts).
 * Gotcha: headings name the component or pattern first. Equipment and incident names are blueberry sample data
 * from opsData.ts as {fr, en} pairs; the states reuse the existing Site.Services.State.* words (Opérationnel,
 * Dégradé, En panne).
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

export const farmOpsMessages = defineMessages(
  {
    'Site.FarmOps.Status.Description':
      'Page d’état : pastille, jauge et liste groupée par état (opérationnel, dégradé, en panne). Les données sont fictives (une bleuetière).',
    'Site.FarmOps.Software.Title': 'Services de Blue Design',
    'Site.FarmOps.Equipment.Title': 'Pastilles et jauge d’état : équipement',
    'Site.FarmOps.Equipment.Alert.Label': 'Équipement en alerte',
    'Site.FarmOps.Equipment.Alert.Detail': '{count} sur {total} à surveiller',
    'Site.FarmOps.Group.Sensors.Title': 'Capteurs',
    'Site.FarmOps.Group.Pumps.Title': 'Pompes d’irrigation',
    'Site.FarmOps.Group.Frost.Title': 'Alarme de gel',
    'Site.FarmOps.Group.Scale.Title': 'Balance',
    'Site.FarmOps.Group.Ovens.Title': 'Fours',
    'Site.FarmOps.Group.Nets.Title': 'Filets contre les oiseaux',
    'Site.FarmOps.Incidents.Title': 'Liste chronologique : historique des incidents',
    'Site.FarmOps.Incidents.Empty': 'Aucun incident. C’est l’état vide de la liste.',
    'Site.FarmOps.Incidents.From': 'Du {from} au {to}',
    'Site.FarmOps.Incidents.Duration.Label': '{minutes} min',

    'Site.FarmOps.History.Title': 'Historique des versions : réglages',
    'Site.FarmOps.History.Empty': 'Aucun changement de réglage enregistré.',

    'Site.FarmOps.Systems.Overall.Title': 'Avancement : {pct} %',
    'Site.FarmOps.Systems.Counts.Description': '{done} terminés, {doing} en cours, {todo} à faire',
    'Site.FarmOps.Systems.Bar.Description': '{done} terminés, {doing} en cours, sur {total}',
    'Site.FarmOps.Systems.Done.State': 'terminé',
    'Site.FarmOps.Systems.Doing.State': 'en cours',
    'Site.FarmOps.Systems.Next.State': 'à faire',
    'Site.FarmOps.Systems.Later.State': 'plus tard',
  },
  {
    'Site.FarmOps.Status.Description':
      'Status page: badge, meter and a list grouped by state (operational, degraded, down). The data is fictional (a blueberry farm).',
    'Site.FarmOps.Software.Title': 'Blue Design services',
    'Site.FarmOps.Equipment.Title': 'Status badges and meter: equipment',
    'Site.FarmOps.Equipment.Alert.Label': 'Equipment on alert',
    'Site.FarmOps.Equipment.Alert.Detail': '{count} of {total} to watch',
    'Site.FarmOps.Group.Sensors.Title': 'Sensors',
    'Site.FarmOps.Group.Pumps.Title': 'Irrigation pumps',
    'Site.FarmOps.Group.Frost.Title': 'Frost alarm',
    'Site.FarmOps.Group.Scale.Title': 'Scale',
    'Site.FarmOps.Group.Ovens.Title': 'Ovens',
    'Site.FarmOps.Group.Nets.Title': 'Bird nets',
    'Site.FarmOps.Incidents.Title': 'Timeline list: incident history',
    'Site.FarmOps.Incidents.Empty': 'No incidents. This is the list’s empty state.',
    'Site.FarmOps.Incidents.From': 'From {from} to {to}',
    'Site.FarmOps.Incidents.Duration.Label': '{minutes} min',

    'Site.FarmOps.History.Title': 'Version history: settings',
    'Site.FarmOps.History.Empty': 'No settings changes recorded yet.',

    'Site.FarmOps.Systems.Overall.Title': 'Progress: {pct}%',
    'Site.FarmOps.Systems.Counts.Description': '{done} done, {doing} in progress, {todo} to do',
    'Site.FarmOps.Systems.Bar.Description': '{done} done, {doing} in progress, of {total}',
    'Site.FarmOps.Systems.Done.State': 'done',
    'Site.FarmOps.Systems.Doing.State': 'in progress',
    'Site.FarmOps.Systems.Next.State': 'to do',
    'Site.FarmOps.Systems.Later.State': 'later',
  },
);

export const { useT: useFarmOpsT } = createI18n(farmOpsMessages);
