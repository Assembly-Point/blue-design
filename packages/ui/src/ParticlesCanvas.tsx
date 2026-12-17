/**
 * ParticlesCanvas.tsx: the React face of the particle engine (sparkles, confetti, snow and so on).
 *
 * Where it lives: packages/ui. It sits on top of particleEngine.ts (the canvas loop) and
 * particlePresets.ts (the named effects). Apps use it for celebrations, success moments
 * and decorative backgrounds.
 *
 * What it gives you: <Particles preset="confetti" /> plays an ambient effect while active
 * is true. fullscreen covers the whole screen, otherwise the effect fills the nearest
 * relatively positioned parent. intensity scales the amount, follow leaves a trail behind
 * the pointer. A ref exposes burst(x, y, preset) for one-off bursts at a point.
 *
 * Worth knowing: the canvas is pointer-events: none, so it never blocks clicks. When the
 * person prefers reduced motion, the engine stops, and the particle quality setting from
 * the adaptive (economy) mode scales the amount down.
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from './cn';
import { ParticleEngine, prefersReducedMotion } from './particleEngine';
import { type ParticlePreset, PRESETS } from './particlePresets';

export interface ParticlesHandle {
  /** One-off burst at screen coordinates (clientX, clientY); the centre when omitted. */
  burst: (x?: number, y?: number, preset?: ParticlePreset) => void;
}

export interface ParticlesProps {
  preset?: ParticlePreset;
  /** Keep the ambient effect running (snow, embers, confetti rain...). Presets without one ignore it. */
  active?: boolean;
  /** Cover the whole screen instead of the parent (the parent must be `relative`). */
  fullscreen?: boolean;
  /** Amount, 1 is normal. */
  intensity?: number;
  /** Leave a trail where the pointer moves (use with `stardust`). */
  follow?: boolean;
  className?: string;
}

/**
 * Particles: a transparent canvas that never takes clicks. Local by default (fills its `relative` parent),
 * or `fullscreen`. Give it a ref to fire bursts. Respects reduced motion; slows itself on weak devices.
 */
export const Particles = forwardRef<ParticlesHandle, ParticlesProps>(function Particles(
  {
    preset = 'sparkle',
    active = false,
    fullscreen = false,
    intensity = 1,
    follow = false,
    className,
  },
  ref,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ParticleEngine | null>(null);
  const live = useRef({ preset, intensity });
  live.current = { preset, intensity };

  // biome-ignore lint/correctness/useExhaustiveDependencies: the canvas is a new element when `fullscreen` flips
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const e = new ParticleEngine(el);
    engine.current = e;
    const fit = () => {
      const r = el.getBoundingClientRect();
      e.resize(r.width, r.height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      e.destroy();
      engine.current = null;
    };
  }, [fullscreen]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `fullscreen` swaps the canvas and engine
  useEffect(() => {
    const e = engine.current;
    const a = PRESETS[preset].ambient;
    if (!active || !e || !a) return;
    return e.emit(a, intensity);
  }, [active, preset, intensity, fullscreen]);

  const burst = useCallback<ParticlesHandle['burst']>((x, y, p) => {
    const e = engine.current;
    const el = canvas.current;
    if (!e || !el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    PRESETS[p ?? live.current.preset].burst(
      e,
      x === undefined ? r.width / 2 : x - r.left,
      y === undefined ? r.height / 2 : y - r.top,
      live.current.intensity,
    );
  }, []);
  useImperativeHandle(ref, () => ({ burst }));

  useEffect(() => {
    if (!follow) return;
    const host = fullscreen ? window : canvas.current?.parentElement;
    if (!host) return;
    let last = 0;
    const move = (ev: Event) => {
      const m = ev as PointerEvent;
      if (m.timeStamp - last < 40) return;
      last = m.timeStamp;
      burst(m.clientX, m.clientY);
    };
    host.addEventListener('pointermove', move);
    return () => host.removeEventListener('pointermove', move);
  }, [follow, fullscreen, burst]);

  const node = (
    <canvas
      ref={canvas}
      className={cn(
        'pointer-events-none size-full',
        fullscreen ? 'fixed inset-0 z-[9999]' : 'absolute inset-0',
        className,
      )}
    />
  );
  return fullscreen ? createPortal(node, document.body) : node;
});
