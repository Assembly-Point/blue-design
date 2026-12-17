/**
 * particleApi.ts: fire particle effects from code that has no component on screen.
 *
 * Where it lives: packages/ui, behind the public `particles` export. Use it from event
 * handlers, toasts and other non-React code that wants a sparkle or confetti burst.
 *
 * What it gives you: particles.burst(x, y, preset) and the ambient helpers. The first call
 * creates ONE full-screen canvas, appended to the body with pointer-events: none and a high
 * z-index, and keeps resizing it with the window. Every later call reuses that canvas.
 *
 * Worth knowing: the canvas is shared by the whole app, so effects from different callers
 * mix on one layer. For an effect that belongs to one area, use the Particles component
 * instead, which draws inside its own parent.
 */
import { ParticleEngine, prefersReducedMotion } from './particleEngine';
import { type ParticlePreset, PRESETS } from './particlePresets';

let engine: ParticleEngine | null = null;

/** One screen-wide canvas, created on first use, for calls that have no component (a handler, a toast). */
function screen(): ParticleEngine {
  if (engine) return engine;
  const el = document.createElement('canvas');
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '9999',
  });
  document.body.append(el);
  engine = new ParticleEngine(el);
  const fit = () => engine?.resize(window.innerWidth, window.innerHeight);
  fit();
  window.addEventListener('resize', fit);
  return engine;
}

/**
 * Particles without a component. `particles.burst('confetti', x, y)` takes screen coordinates (centre when
 * omitted). `particles.start('snow')` runs an ambient effect and returns the function that stops it.
 */
export const particles = {
  burst(preset: ParticlePreset, x?: number, y?: number, intensity = 1): void {
    if (prefersReducedMotion()) return;
    const e = screen();
    PRESETS[preset].burst(e, x ?? e.w / 2, y ?? e.h / 2, intensity);
  },
  start(preset: ParticlePreset, intensity = 1): () => void {
    const a = PRESETS[preset].ambient;
    if (!a) return () => {};
    return screen().emit(a, intensity);
  },
  /** Stops everything and clears the screen. */
  clear(): void {
    engine?.clear();
  },
};
