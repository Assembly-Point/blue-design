/**
 * deviceProbe.ts: reads the browser signals that quality.ts's probeTier needs.
 *
 * Context: GraphicsQuality's "Auto" preset should pick low, medium or high from the device itself,
 * not from a hardcoded value. This file gathers the signals; probeTier decides.
 * What it implements: probeInputFrom (pure, takes a navigator-like object so tests need no browser)
 * and readProbeInput (reads the live navigator and the WebGL renderer name, or nothing when the
 * browser has no WebGL).
 * Gotcha: every signal is optional. Missing values fall back to probeTier's defaults, so an
 * unknown device lands on "medium" rather than failing.
 */
import type { ProbeInput } from './quality';

export interface NavigatorSignals {
  deviceMemory?: number;
  hardwareConcurrency?: number;
}

/** Maps browser signals to the probe input. Pure, so it is easy to test. */
export function probeInputFrom(
  nav: NavigatorSignals,
  extra: { renderer?: string; devicePixelRatio?: number } = {},
): ProbeInput {
  return {
    renderer: extra.renderer,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    devicePixelRatio: extra.devicePixelRatio,
  };
}

/** The unmasked WebGL renderer name, or undefined when WebGL or the debug extension is missing. */
function webglRenderer(): string | undefined {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    if (!gl) return undefined;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return undefined;
    const name = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    return typeof name === 'string' ? name : undefined;
  } catch {
    return undefined;
  }
}

/** Reads the live device signals. Server-side (no window) it returns an empty probe. */
export function readProbeInput(): ProbeInput {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return {};
  return probeInputFrom(navigator as NavigatorSignals, {
    renderer: webglRenderer(),
    devicePixelRatio: window.devicePixelRatio,
  });
}
