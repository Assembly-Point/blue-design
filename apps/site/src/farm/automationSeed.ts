/**
 * automationSeed.ts: the starter automation rules of the farm and the sensor keys that trigger them.
 *
 * Where it lives: apps/site/src/farm, used by the Automations page.
 * Problem: an empty rules page tells a first visitor nothing. The farm needs its four real chores
 * already set up: irrigate when the soil is dry, warn of frost, say when berries are ripe, and send
 * the buyers their summary.
 * What it does: farmRules() builds the four rules in the visitor's language; seedFarmRules() writes
 * them once, only when there are no rules yet, and remembers it did so a deleted rule stays deleted.
 * A sensor is a registered storage key: writing a reading to it fires the data rule watching it.
 * Gotcha: the automation runner only sees that a key changed, never its value. So a sensor writes only
 * when it crosses its threshold (moisture under 20 %, air under 2 degrees, berries at 13 Brix or more).
 * The schedule trigger has a daily mode but no weekly one, so the buyer summary is sent each morning.
 */
import { type Rule, readRules, writeRules } from '@blue-design/automations';
import { registerKey, type StorageAdapter } from '@blue-design/core/storage';
import type { ProjectKey } from '../catalog.project';

export const SENSOR = {
  moisture: registerKey<{ pct: number; at: number } | null>({
    key: 'apds:farm:sensor:moisture',
    version: 1,
    label: 'Field sensor: soil moisture',
    fallback: null,
    format: 'json',
  }),
  frost: registerKey<{ celsius: number; at: number } | null>({
    key: 'apds:farm:sensor:frost',
    version: 1,
    label: 'Field sensor: air temperature',
    fallback: null,
    format: 'json',
  }),
  ripe: registerKey<{ brix: number; at: number } | null>({
    key: 'apds:farm:sensor:brix',
    version: 1,
    label: 'Field sensor: berry sugar',
    fallback: null,
    format: 'json',
  }),
} as const;

const seeded = registerKey<boolean>({
  key: 'apds:site:automations-seeded',
  version: 1,
  label: 'Farm automations installed',
  fallback: false,
  format: 'json',
});

type T = (key: ProjectKey) => string;

/** The four starter rules, named and worded in the language `t` speaks. */
export function farmRules(t: T): Rule[] {
  return [
    {
      id: 'farm-irrigation',
      name: t('Site.Farm.Automations.Moisture.Name'),
      enabled: true,
      trigger: { kind: 'data', key: SENSOR.moisture.key, prefix: false },
      action: {
        kind: 'notify',
        level: 'info',
        title: t('Site.Farm.Automations.Moisture.Title'),
        body: t('Site.Farm.Automations.Moisture.Body'),
      },
    },
    {
      id: 'farm-frost',
      name: t('Site.Farm.Automations.Frost.Name'),
      enabled: true,
      trigger: { kind: 'data', key: SENSOR.frost.key, prefix: false },
      action: {
        kind: 'notify',
        level: 'warning',
        title: t('Site.Farm.Automations.Frost.Title'),
        body: t('Site.Farm.Automations.Frost.Body'),
      },
    },
    {
      id: 'farm-pick-ready',
      name: t('Site.Farm.Automations.Ripe.Name'),
      enabled: true,
      trigger: { kind: 'data', key: SENSOR.ripe.key, prefix: false },
      action: {
        kind: 'notify',
        level: 'success',
        title: t('Site.Farm.Automations.Ripe.Title'),
        body: t('Site.Farm.Automations.Ripe.Body'),
      },
    },
    {
      id: 'farm-buyer-summary',
      name: t('Site.Farm.Automations.Summary.Name'),
      enabled: true,
      trigger: { kind: 'schedule', mode: 'daily', time: '07:00' },
      action: {
        kind: 'notify',
        level: 'info',
        title: t('Site.Farm.Automations.Summary.Title'),
        body: t('Site.Farm.Automations.Summary.Body'),
      },
    },
  ];
}

/** Installs the starter rules on the very first visit with no rules. Returns true when it wrote them. */
export function seedFarmRules(t: T, adapter?: StorageAdapter): boolean {
  if (seeded.get(adapter) || readRules(adapter).length > 0) return false;
  writeRules(farmRules(t), adapter);
  seeded.set(true, adapter);
  return true;
}
