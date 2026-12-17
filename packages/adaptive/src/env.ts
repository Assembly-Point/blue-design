/**
 * env.ts: reads the real device and browser signals the controller needs
 * This file answers "what kind of device is this?" using only browser APIs, with no guessing.
 * browserEnv() collects memory, CPU cores, battery level, data saver, connection speed, reduced motion and visibility into one snapshot.
 * probeGpuRenderer() asks WebGL for the GPU name, which is a strong hint of how heavy the 3D scenes will be.
 * Every read is guarded, so a browser without a given API simply reports null for that signal and the scoring carries on.
 * Nothing here schedules work or stores data, which keeps the controller easy to test with a fake environment.
 */

import { NEUTRAL_ENV } from './controller';
import type { BatteryState, Env, EnvSnapshot } from './types';

interface NavExtra {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  getBattery?: () => Promise<EventTarget & { level: number; charging: boolean }>;
  connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
}

/** Unmasked GPU renderer through WebGL. Null when WebGL or the debug extension is missing. */
export function probeGpuRenderer(doc: Document = document): string | null {
  try {
    const gl = doc.createElement('canvas').getContext('webgl');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return typeof r === 'string' ? r : null;
  } catch {
    return null;
  }
}

/** Reads the real device. Safe to call during SSR: it returns a neutral snapshot. */
export function browserEnv(): Env {
  if (typeof window === 'undefined') return { read: () => NEUTRAL_ENV, subscribe: () => () => {} };
  const nav = navigator as Navigator & NavExtra;
  let battery: BatteryState | null = null;
  let gpu: string | null | undefined;
  const listeners = new Set<() => void>();
  const emit = () => {
    for (const fn of listeners) fn();
  };
  const mq = (q: string) => window.matchMedia(q);
  const motion = mq('(prefers-reduced-motion: reduce)');
  const data = mq('(prefers-reduced-data: reduce)');

  nav
    .getBattery?.()
    .then((b) => {
      const sync = () => {
        battery = { level: b.level, charging: b.charging };
        emit();
      };
      sync();
      b.addEventListener('levelchange', sync);
      b.addEventListener('chargingchange', sync);
    })
    .catch(() => {});

  return {
    read(): EnvSnapshot {
      gpu ??= probeGpuRenderer();
      return {
        deviceMemory: nav.deviceMemory ?? null,
        cores: nav.hardwareConcurrency ?? null,
        battery,
        saveData: nav.connection?.saveData === true,
        effectiveType: nav.connection?.effectiveType ?? null,
        reducedMotion: motion.matches,
        reducedData: data.matches,
        gpuRenderer: gpu,
        visible: document.visibilityState !== 'hidden',
      };
    },
    subscribe(fn) {
      listeners.add(fn);
      const targets: EventTarget[] = [motion, data, document];
      if (nav.connection) targets.push(nav.connection);
      const evs = ['change', 'visibilitychange'];
      for (const t of targets) for (const e of evs) t.addEventListener(e, fn);
      return () => {
        listeners.delete(fn);
        for (const t of targets) for (const e of evs) t.removeEventListener(e, fn);
      };
    },
  };
}
