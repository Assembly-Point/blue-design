/**
 * opsData.ts: the farm's equipment, incidents and settings history, the sample data of the Status and History pages.
 *
 * Where it lives: apps/site/src/farm. Read by Status.tsx, IncidentHistory.tsx and History.tsx.
 * Problem: those pages were written for a software product (services, outages). The sample data has to give
 * them something to show, so the things that break are sensors, irrigation pumps, the frost alarm, the
 * packing-shed scale, the ovens and the bird nets of the fictional blueberry farm.
 * What it does: one list of equipment with its state, a list of past incidents ("starlings breached the north
 * nets"), and a seed of changes to farm settings for the History page. Text is a {fr, en} pair (see domain.ts).
 * Gotcha: demo data, fixed dates in July 2026 so screenshots and tests never change. The History seed is only
 * shown while the stored history is empty; it is never written unless the person restores a version.
 */
import type { HistoryEntry } from '@blue-design/systems/history';
import type { Text } from './domain';

export type OpsState = 'ok' | 'warn' | 'down';
export type EquipmentGroup = 'sensors' | 'pumps' | 'frost' | 'scale' | 'ovens' | 'nets';

export interface Equipment {
  id: string;
  group: EquipmentGroup;
  name: Text;
  note: Text;
  state: OpsState;
}

export const GROUPS: EquipmentGroup[] = ['sensors', 'pumps', 'frost', 'scale', 'ovens', 'nets'];

const T = (fr: string, en: string): Text => ({ fr, en });

export const EQUIPMENT: Equipment[] = [
  {
    id: 'soil-f1',
    group: 'sensors',
    name: T('Sondes de sol, Champ du Ruisseau', 'Soil probes, Champ du Ruisseau'),
    note: T('12 sondes sur 12 répondent', '12 of 12 probes reporting'),
    state: 'ok',
  },
  {
    id: 'soil-f5',
    group: 'sensors',
    name: T('Sondes de sol, Pointe Nord', 'Soil probes, Pointe Nord'),
    note: T(
      '11 sondes sur 12, la sonde 7 est muette depuis 4 h',
      '11 of 12 probes, probe 7 has been silent for 4 h',
    ),
    state: 'warn',
  },
  {
    id: 'mast',
    group: 'sensors',
    name: T('Mât météo', 'Weather mast'),
    note: T(
      'Vent, pluie et température aux 5 minutes',
      'Wind, rain and temperature every 5 minutes',
    ),
    state: 'ok',
  },
  {
    id: 'p1',
    group: 'pumps',
    name: T('Pompe P1 (ruisseau)', 'Pump P1 (creek)'),
    note: T('En marche, 62 psi', 'Running, 62 psi'),
    state: 'ok',
  },
  {
    id: 'p2',
    group: 'pumps',
    name: T('Pompe P2 (goutte-à-goutte, Pointe Nord)', 'Pump P2 (drip line, Pointe Nord)'),
    note: T('Au repos, prochain cycle à 21 h', 'Idle, next cycle at 9 p.m.'),
    state: 'ok',
  },
  {
    id: 'p3',
    group: 'pumps',
    name: T('Pompe P3 (Le Grand Ouest)', 'Pump P3 (Le Grand Ouest)'),
    note: T(
      'Pression encore basse (41 psi) après la réparation',
      'Pressure still low (41 psi) after the repair',
    ),
    state: 'warn',
  },
  {
    id: 'frost',
    group: 'frost',
    name: T('Sonde et sirène de gel', 'Frost probe and siren'),
    note: T(
      'Armée à 2 °C, texto à Gilles et à Noor',
      'Armed at 2 °C, text message to Gilles and Noor',
    ),
    state: 'ok',
  },
  {
    id: 'scale',
    group: 'scale',
    name: T('Balance du hangar', 'Packing-shed scale'),
    note: T(
      'Étalonnée ce matin avec un sac de sucre de 2 kg',
      'Calibrated this morning with a 2 kg bag of sugar',
    ),
    state: 'ok',
  },
  {
    id: 'oven1',
    group: 'ovens',
    name: T('Four 1', 'Oven 1'),
    note: T('Tartes classiques en cuisson, 205 °C', 'Classic pies baking, 205 °C'),
    state: 'ok',
  },
  {
    id: 'oven2',
    group: 'ovens',
    name: T('Four 2', 'Oven 2'),
    note: T(
      'Remis en marche après le disjoncteur, trois grilles au lieu de quatre',
      'Back on after the breaker trip, three racks instead of four',
    ),
    state: 'warn',
  },
  {
    id: 'nets-n',
    group: 'nets',
    name: T('Filets nord', 'North nets'),
    note: T(
      'Brèche de 3 m réparée, à revérifier demain',
      '3 m breach repaired, to recheck tomorrow',
    ),
    state: 'warn',
  },
  {
    id: 'nets-s',
    group: 'nets',
    name: T('Filets sud', 'South nets'),
    note: T('Intacts, tendus à 24 kg', 'Intact, tensioned to 24 kg'),
    state: 'ok',
  },
];

export interface EquipmentSummary {
  total: number;
  ok: number;
  warn: number;
  down: number;
  /** Share of equipment that is not fully working, 0 to 100. */
  alertPct: number;
}

export function summarize(list: readonly Equipment[] = EQUIPMENT): EquipmentSummary {
  const count = (s: OpsState) => list.filter((e) => e.state === s).length;
  const total = list.length;
  const ok = count('ok');
  return {
    total,
    ok,
    warn: count('warn'),
    down: count('down'),
    alertPct: total ? Math.round(((total - ok) / total) * 100) : 0,
  };
}

export interface Incident {
  id: string;
  where: Text;
  title: Text;
  state: 'warn' | 'down';
  /** Epoch milliseconds. */
  start: number;
  end: number;
}

const at = (day: number, hour: number, minute: number) => Date.UTC(2026, 6, day, hour, minute);

export const INCIDENTS: Incident[] = [
  {
    id: 'i-oven2',
    where: T('Four 2', 'Oven 2'),
    title: T(
      'Le four 2 a fait sauter le disjoncteur pendant la fournée de tartes à l’érable',
      'Oven 2 tripped the breaker during the maple pie run',
    ),
    state: 'down',
    start: at(23, 20, 5),
    end: at(23, 20, 50),
  },
  {
    id: 'i-nets',
    where: T('Filets nord', 'North nets'),
    title: T('Des étourneaux ont percé les filets nord', 'Starlings breached the north nets'),
    state: 'warn',
    start: at(22, 9, 10),
    end: at(22, 13, 40),
  },
  {
    id: 'i-pump',
    where: T('Pompe P3', 'Pump P3'),
    title: T(
      'La pompe P3 a perdu de la pression : une marmotte a mâchouillé un tuyau',
      'Pump P3 lost pressure: a groundhog chewed a hose',
    ),
    state: 'warn',
    start: at(21, 14, 30),
    end: at(21, 16, 10),
  },
  {
    id: 'i-frost',
    where: T('Alarme de gel', 'Frost alarm'),
    title: T(
      'Fausse alerte de gel : le chat de la grange dormait sur la sonde',
      'False frost alarm: the barn cat was sleeping on the probe',
    ),
    state: 'warn',
    start: at(20, 7, 12),
    end: at(20, 7, 40),
  },
  {
    id: 'i-dog',
    where: T('Contrôle qualité', 'Quality control'),
    title: T(
      'Biscuit a recraché une baie du lot 12 : billet ouvert, lot retenu',
      'Biscuit spat out a batch 12 berry: ticket opened, batch held back',
    ),
    state: 'warn',
    start: at(19, 15, 0),
    end: at(19, 17, 30),
  },
  {
    id: 'i-scale',
    where: T('Balance du hangar', 'Packing-shed scale'),
    title: T(
      'La balance dérivait de 40 g, recalibrée avec un sac de sucre',
      'The scale drifted by 40 g, recalibrated with a bag of sugar',
    ),
    state: 'warn',
    start: at(18, 11, 0),
    end: at(18, 11, 45),
  },
];

/** Newest incident first, without changing the source list. */
export const incidentsNewestFirst = (list: readonly Incident[] = INCIDENTS): Incident[] =>
  [...list].sort((a, b) => b.start - a.start);

/** Minutes between the start and the end of an incident, at least 1. */
export const incidentMinutes = (i: Incident): number =>
  Math.max(1, Math.round((i.end - i.start) / 60_000));

/** Changes to the farm's settings, shown on the History page while nothing else has been recorded. */
export function farmHistorySeed(): HistoryEntry[] {
  const entry = (
    n: number,
    ms: number,
    who: string,
    type: HistoryEntry['type'],
    subject: string,
    before: Record<string, string | number>,
    after: Record<string, string | number>,
  ): HistoryEntry => ({ id: `farm-${n}`, at: ms, who, type, subject, before, after });
  return [
    entry(
      1,
      Date.UTC(2026, 4, 30, 13, 0),
      'Biscuit',
      'content',
      'qa.taste-test',
      { berriesPerBatch: 0, verdict: 'none' },
      { berriesPerBatch: 1, verdict: 'tail wag' },
    ),
    entry(
      2,
      Date.UTC(2026, 5, 2, 1, 15),
      'Noor',
      'settings',
      'frost-alarm',
      { thresholdC: 1, notify: 'Gilles' },
      { thresholdC: 1, notify: 'Gilles, Noor' },
    ),
    entry(
      3,
      Date.UTC(2026, 6, 17, 22, 40),
      'Noor',
      'settings',
      'frost-alarm',
      { thresholdC: 1, notify: 'Gilles, Noor' },
      { thresholdC: 2, notify: 'Gilles, Noor' },
    ),
    entry(
      4,
      Date.UTC(2026, 6, 19, 12, 30),
      'Noor',
      'settings',
      'irrigation.pointe-nord',
      { mode: 'timer', cycle: '06:00, 10 min' },
      { mode: 'soil probe', cycle: '21:00, 15 min' },
    ),
    entry(
      5,
      Date.UTC(2026, 6, 19, 14, 0),
      'Marie-Ève',
      'settings',
      'scale.tare',
      { tareG: 410 },
      { tareG: 380 },
    ),
    entry(
      6,
      Date.UTC(2026, 6, 22, 19, 0),
      'Wren',
      'settings',
      'nets.north',
      { heightM: 3, meshMm: 20, tensionKg: 18 },
      { heightM: 3.5, meshMm: 15, tensionKg: 24 },
    ),
    entry(
      7,
      Date.UTC(2026, 6, 23, 21, 0),
      'Marie-Ève',
      'settings',
      'oven2.load',
      { racks: 4, breakerA: 30 },
      { racks: 3, breakerA: 30 },
    ),
  ];
}
