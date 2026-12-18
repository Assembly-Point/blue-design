/**
 * catalog.farmOps.ts: the text of the farm operations pages (Status, incident history, History, system progress).
 * French is the source.
 *
 * Where it lives: apps/site/src/farm. Not registered with registerCatalog on purpose (see catalog.farm.ts).
 * Gotcha: equipment and incident names come from opsData.ts as {fr, en} pairs; the states reuse the existing
 * Site.Services.State.* words (Opérationnel, Dégradé, En panne).
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

export const farmOpsMessages = defineMessages(
  {
    'Site.FarmOps.Status.Description':
      'Capteurs, pompes, alarme de gel, balance et fours de la Ferme Bleuet, puis le logiciel qui les surveille.',
    'Site.FarmOps.Software.Title': 'Le logiciel Bleuet',
    'Site.FarmOps.Equipment.Title': 'Équipement de la ferme',
    'Site.FarmOps.Equipment.Alert.Label': 'Équipement en alerte',
    'Site.FarmOps.Equipment.Alert.Detail': '{count} sur {total} à surveiller',
    'Site.FarmOps.Group.Sensors.Title': 'Capteurs',
    'Site.FarmOps.Group.Pumps.Title': 'Pompes d’irrigation',
    'Site.FarmOps.Group.Frost.Title': 'Alarme de gel',
    'Site.FarmOps.Group.Scale.Title': 'Balance',
    'Site.FarmOps.Group.Ovens.Title': 'Fours',
    'Site.FarmOps.Group.Nets.Title': 'Filets contre les oiseaux',
    'Site.FarmOps.Incidents.Title': 'Incidents de la saison',
    'Site.FarmOps.Incidents.Empty': 'Aucun incident cette saison. Touchons du bois.',
    'Site.FarmOps.Incidents.From': 'Du {from} au {to}',
    'Site.FarmOps.Incidents.Duration.Label': '{minutes} min',

    'Site.FarmOps.History.Title': 'Historique des réglages de la ferme',
    'Site.FarmOps.History.Empty': 'Aucun changement de réglage enregistré.',

    'Site.FarmOps.Systems.Overall.Title': 'Le chantier pousse : {pct} %',
    'Site.FarmOps.Systems.Counts.Description':
      '{done} récoltés, {doing} en croissance, {todo} à planter',
    'Site.FarmOps.Systems.Bar.Description': '{done} récoltés, {doing} en croissance, sur {total}',
    'Site.FarmOps.Systems.Done.State': 'récolté',
    'Site.FarmOps.Systems.Doing.State': 'en croissance',
    'Site.FarmOps.Systems.Next.State': 'à planter',
    'Site.FarmOps.Systems.Later.State': 'prochaine saison',
  },
  {
    'Site.FarmOps.Status.Description':
      'Sensors, pumps, frost alarm, scale and ovens of Ferme Bleuet, then the software that watches them.',
    'Site.FarmOps.Software.Title': 'The Bleuet software',
    'Site.FarmOps.Equipment.Title': 'Farm equipment',
    'Site.FarmOps.Equipment.Alert.Label': 'Equipment on alert',
    'Site.FarmOps.Equipment.Alert.Detail': '{count} of {total} to watch',
    'Site.FarmOps.Group.Sensors.Title': 'Sensors',
    'Site.FarmOps.Group.Pumps.Title': 'Irrigation pumps',
    'Site.FarmOps.Group.Frost.Title': 'Frost alarm',
    'Site.FarmOps.Group.Scale.Title': 'Scale',
    'Site.FarmOps.Group.Ovens.Title': 'Ovens',
    'Site.FarmOps.Group.Nets.Title': 'Bird nets',
    'Site.FarmOps.Incidents.Title': 'Incidents this season',
    'Site.FarmOps.Incidents.Empty': 'No incidents this season. Knock on wood.',
    'Site.FarmOps.Incidents.From': 'From {from} to {to}',
    'Site.FarmOps.Incidents.Duration.Label': '{minutes} min',

    'Site.FarmOps.History.Title': 'Farm settings history',
    'Site.FarmOps.History.Empty': 'No settings changes recorded yet.',

    'Site.FarmOps.Systems.Overall.Title': 'The build is growing: {pct}%',
    'Site.FarmOps.Systems.Counts.Description': '{done} harvested, {doing} growing, {todo} to plant',
    'Site.FarmOps.Systems.Bar.Description': '{done} harvested, {doing} growing, of {total}',
    'Site.FarmOps.Systems.Done.State': 'harvested',
    'Site.FarmOps.Systems.Doing.State': 'growing',
    'Site.FarmOps.Systems.Next.State': 'to plant',
    'Site.FarmOps.Systems.Later.State': 'next season',
  },
);

export const { useT: useFarmOpsT } = createI18n(farmOpsMessages);
