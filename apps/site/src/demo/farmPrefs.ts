/**
 * farmPrefs.ts: the grower's farm settings: farm name, weight unit and which harvest alerts are on.
 *
 * Where it lives: apps/site/src/demo, edited in ProfileSettings.tsx, read by the demos that print a weight.
 * Problem: the profile of the Settings window knows a name, a language and a unit system, but a grower also
 * has a farm and wants alerts. And a unit choice that no page obeys is a fake setting.
 * What it does: keeps the farm name and the alerts under one registered key (so "export all" and
 * "delete all" find them), and reads the unit from the profile's own `units` preference so there is one
 * source of truth: metric means kilograms, imperial means pounds.
 * Gotcha: the module reads the saved value on use, so a second tab sees the change through subscribe.
 */
import { registerKey } from '@blue-design/core/storage';
import { useSyncExternalStore } from 'react';
import { FARM } from '../farm/domain';
import type { Units } from './berrySage';
import { useProfileData } from './profileStore';

export type AlertId = 'ripe' | 'frost' | 'rain' | 'timer';
export const ALERT_IDS: readonly AlertId[] = ['ripe', 'frost', 'rain', 'timer'];

export interface FarmSettings {
  farm: string;
  alerts: Record<AlertId, boolean>;
}

export const DEFAULT_FARM: FarmSettings = {
  farm: FARM.name,
  alerts: { ripe: true, frost: true, rain: false, timer: true },
};

const key = registerKey<FarmSettings>({
  key: 'apds:demo:farm',
  version: 1,
  label: 'Farm settings',
  fallback: DEFAULT_FARM,
  format: 'json',
});

/** A saved value from an older or damaged store never crashes the page: each field falls back alone. */
export function readFarm(raw: Partial<FarmSettings> | null | undefined): FarmSettings {
  // The name is kept as typed (spaces included) so a field can be edited word by word; an empty one shows the default.
  const farm = typeof raw?.farm === 'string' ? raw.farm.slice(0, 60) : DEFAULT_FARM.farm;
  const alerts = { ...DEFAULT_FARM.alerts };
  for (const id of ALERT_IDS) {
    const v = raw?.alerts?.[id];
    if (typeof v === 'boolean') alerts[id] = v;
  }
  return { farm, alerts };
}

/** One cached snapshot, so React sees the same object until the stored value really changes. */
let snapshot = readFarm(key.get());
const listeners = new Set<() => void>();
key.subscribe(() => {
  snapshot = readFarm(key.get());
  for (const fn of listeners) fn();
});

export const getFarm = (): FarmSettings => snapshot;

export function setFarm(patch: Partial<FarmSettings>): void {
  const now = getFarm();
  key.set(readFarm({ ...now, ...patch, alerts: { ...now.alerts, ...patch.alerts } }));
}

export function resetFarm(): void {
  key.set(DEFAULT_FARM);
}

/** The weight unit the demos print: kilograms for metric, pounds for imperial. */
export const unitsOf = (system: 'metric' | 'imperial'): Units => system;

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export function useFarmSettings(): FarmSettings {
  return useSyncExternalStore(subscribe, getFarm, () => DEFAULT_FARM);
}

export function useFarmPrefs(): FarmSettings & { units: Units } {
  const farm = useFarmSettings();
  const { preferences } = useProfileData();
  return {
    ...farm,
    farm: farm.farm.trim() || DEFAULT_FARM.farm,
    units: unitsOf(preferences.units),
  };
}
