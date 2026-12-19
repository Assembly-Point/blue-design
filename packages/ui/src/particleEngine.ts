/**
 * particleEngine.ts: the canvas engine under every particle effect in Blue Design.
 *
 * Where it lives: packages/ui, the low-level layer. ParticlesCanvas.tsx (React) and particleApi.ts
 * (no component) both drive this engine, and particlePresets.ts defines the named effects.
 *
 * What it gives you: ParticleEngine, a class that owns one canvas and one requestAnimationFrame
 * loop. It moves simple particle objects (position, velocity, gravity, drag, life, shape)
 * and draws shapes by hand (star, circle, heart, ring, streak and so on). It has no
 * dependencies. setParticleQuality(scale) changes how many particles are drawn, which the
 * economy mode of adaptive devices uses. prefersReducedMotion() tells callers when to stop.
 *
 * Worth knowing: the loop only runs while there are particles or an ambient effect, so an
 * idle page costs nothing. Respect prefersReducedMotion() before starting a burst.
 */

import { timescaleFor } from '@blue-design/tokens';
import { motionReduced } from './motionPref';

export type ParticleShape =
  | 'star'
  | 'circle'
  | 'rect'
  | 'heart'
  | 'ring'
  | 'bubble'
  | 'streak'
  | 'glow'
  | 'ribbon'
  | 'petal'
  | 'leaf'
  | 'bat'
  | 'balloon';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Gravity in px/s² (negative floats up). */
  gy: number;
  /** Air drag, 0 = none. */
  drag: number;
  age: number;
  life: number;
  size: number;
  /** Size multiplier reached at the end of life (0 shrinks away). */
  endSize: number;
  rot: number;
  vr: number;
  color: string;
  shape: ParticleShape;
  /** Horizontal wobble in px/s, with its frequency and phase. */
  sway: number;
  swayF: number;
  phase: number;
  /** Rect flutter: the particle flips as it falls. */
  flip: boolean;
  /** Blink rate (radians per second). 0 = steady. A blinking glow is off most of the time, like a firefly. */
  blink: number;
  onDeath?: (p: Particle, e: ParticleEngine) => void;
}

export type ParticleInit = Partial<Particle> &
  Pick<Particle, 'x' | 'y' | 'life' | 'size' | 'color'>;

export interface Ambient {
  /** Particles per second at intensity 1. */
  rate: (w: number, h: number) => number;
  spawn: (e: ParticleEngine, w: number, h: number, k: number) => void;
  /** Seconds simulated before the first frame, so snow is already falling. */
  warm?: number;
}

/** Shared quality factor (0.3 to 1). Lower it on weak devices; the engine also lowers it when frames run slow. */
export const quality = {
  scale: typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 2 ? 0.6 : 1,
};
export function setParticleQuality(scale: number): void {
  quality.scale = Math.min(1, Math.max(0.3, scale));
}

/** OS setting, Appearance choice or economy mode (motionPref.ts). Kept under this name for callers. */
export const prefersReducedMotion = motionReduced;

const MAX = 1400;

export class ParticleEngine {
  list: Particle[] = [];
  w = 0;
  h = 0;
  private ctx: CanvasRenderingContext2D | null;
  private raf = 0;
  private last = 0;
  private slow = 0;
  private dpr = 1;
  private emitters = new Set<{ a: Ambient; k: number; acc: number }>();

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(w * this.dpr));
    this.canvas.height = Math.max(1, Math.round(h * this.dpr));
  }

  get busy(): boolean {
    return this.list.length > 0 || this.emitters.size > 0;
  }

  add(init: ParticleInit): Particle | null {
    if (this.list.length >= MAX * quality.scale) return null;
    const p: Particle = {
      vx: 0,
      vy: 0,
      gy: 0,
      drag: 0,
      age: 0,
      endSize: 1,
      rot: 0,
      vr: 0,
      shape: 'circle',
      sway: 0,
      swayF: 2,
      phase: Math.random() * 6.28,
      flip: false,
      blink: 0,
      ...init,
    };
    this.list.push(p);
    this.wake();
    return p;
  }

  /** Keeps spawning until the returned function is called. */
  emit(a: Ambient, k = 1): () => void {
    if (prefersReducedMotion()) return () => {};
    const em = { a, k, acc: 0 };
    this.emitters.add(em);
    for (let t = 0; t < (a.warm ?? 0); t += 1 / 30) this.step(1 / 30, true);
    this.wake();
    return () => {
      this.emitters.delete(em);
    };
  }

  clear(): void {
    this.list.length = 0;
    this.emitters.clear();
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.clear();
  }

  private wake(): void {
    if (this.raf || !this.ctx) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number): void => {
    this.raf = 0;
    const raw = (now - this.last) / 1000;
    this.last = now;
    // Sustained slow frames: spawn fewer particles from now on.
    this.slow = raw > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 20) {
      quality.scale = Math.max(0.3, quality.scale * 0.8);
      this.slow = 0;
    }
    // Timescale (global x data-timescale on the canvas or an ancestor) slows or speeds the whole effect.
    this.step(Math.min(0.05, raw) * timescaleFor(this.canvas), false);
    this.draw();
    if (this.busy) this.raf = requestAnimationFrame(this.frame);
    else this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  };

  private step(dt: number, warm: boolean): void {
    for (const em of this.emitters) {
      em.acc += em.a.rate(this.w, this.h) * em.k * quality.scale * dt;
      while (em.acc >= 1) {
        em.acc -= 1;
        em.a.spawn(this, this.w, this.h, em.k);
      }
    }
    const next: Particle[] = [];
    const dead: Particle[] = [];
    for (const p of this.list) {
      p.age += dt;
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gy * dt;
      p.x += p.vx * dt + Math.sin(p.phase + p.age * p.swayF) * p.sway * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const off = p.y > this.h + 80 || p.y < -120 || p.x < -120 || p.x > this.w + 120;
      if (p.age >= p.life || off) dead.push(p);
      else next.push(p);
    }
    this.list = next;
    if (!warm) for (const p of dead) if (p.age >= p.life) p.onDeath?.(p, this);
  }

  private draw(): void {
    const c = this.ctx;
    if (!c) return;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    for (const p of this.list) {
      const t = p.age / p.life;
      const alpha = Math.min(1, p.age / 0.12, (1 - t) / 0.35);
      if (alpha <= 0) continue;
      const s = p.size * (1 + (p.endSize - 1) * t);
      // A blink is a short flash, then dark: the firefly reads as a light, not a dot.
      const flash = p.blink && Math.sin(p.phase + p.age * p.blink) < 0.8 ? 0.05 : 1;
      c.globalAlpha = alpha * flash;
      c.fillStyle = p.color;
      c.strokeStyle = p.color;
      drawShape(c, p, s);
    }
    c.globalAlpha = 1;
  }
}

function drawShape(c: CanvasRenderingContext2D, p: Particle, s: number): void {
  if (p.shape === 'streak') {
    c.lineWidth = Math.max(1, s * 0.5);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
    c.stroke();
    return;
  }
  if (p.shape === 'glow') {
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s);
    g.addColorStop(0, p.color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x, p.y, s, 0, 6.2832);
    c.fill();
    return;
  }
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.rot);
  const r = s / 2;
  c.beginPath();
  switch (p.shape) {
    case 'circle':
      c.arc(0, 0, r, 0, 6.2832);
      c.fill();
      break;
    case 'ring':
      c.lineWidth = 1.4;
      c.arc(0, 0, r, 0, 6.2832);
      c.stroke();
      c.globalAlpha *= 0.5;
      c.beginPath();
      c.arc(-r * 0.35, -r * 0.35, r * 0.18, 0, 6.2832);
      c.fill();
      break;
    case 'bubble': {
      // A soap bubble: a clear body that is brighter at the rim, a thin tinted edge and two glints.
      const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, 'rgba(255,255,255,0.04)');
      g.addColorStop(0.7, 'rgba(255,255,255,0.14)');
      g.addColorStop(1, 'rgba(255,255,255,0.5)');
      c.fillStyle = g;
      c.arc(0, 0, r, 0, 6.2832);
      c.fill();
      c.globalAlpha *= 0.8;
      c.strokeStyle = p.color;
      c.lineWidth = Math.max(0.8, r * 0.07);
      c.stroke();
      c.globalAlpha /= 0.8;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(-r * 0.45, -r * 0.5, r * 0.2, r * 0.1, -0.7, 0, 6.2832);
      c.fill();
      c.beginPath();
      c.arc(r * 0.4, r * 0.38, r * 0.07, 0, 6.2832);
      c.fill();
      break;
    }
    case 'rect':
      c.scale(1, p.flip ? Math.cos(p.phase + p.age * 7) : 1);
      c.fillRect(-r, -r * 0.55, s, s * 0.55);
      break;
    case 'ribbon': {
      // Wavy strip that curls as it flies.
      c.lineWidth = Math.max(1.5, s * 0.16);
      c.lineCap = 'round';
      const w = Math.sin(p.phase + p.age * 9) * r * 0.5;
      c.moveTo(-r, 0);
      c.bezierCurveTo(-r * 0.4, -r * 0.6 + w, r * 0.1, r * 0.6 - w, r, w * 0.4);
      c.stroke();
      break;
    }
    case 'petal':
      c.moveTo(0, -r);
      c.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.7, r * 0.7, 0, r);
      c.bezierCurveTo(-r * 0.7, r * 0.7, -r * 0.9, -r * 0.5, 0, -r);
      c.scale(1, p.flip ? 0.4 + Math.abs(Math.cos(p.phase + p.age * 3)) * 0.6 : 1);
      c.fill();
      break;
    case 'leaf':
      c.scale(1, 0.4 + Math.abs(Math.cos(p.phase + p.age * 2.5)) * 0.6);
      c.moveTo(-r, 0);
      c.quadraticCurveTo(0, -r * 0.9, r, 0);
      c.quadraticCurveTo(0, r * 0.9, -r, 0);
      c.fill();
      c.globalAlpha *= 0.45;
      c.strokeStyle = '#3b1d08';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-r, 0);
      c.lineTo(r * 0.8, 0);
      c.stroke();
      break;
    case 'bat': {
      const f = 0.45 + Math.abs(Math.sin(p.phase + p.age * 11)) * 0.55;
      c.moveTo(0, -r * 0.25);
      c.quadraticCurveTo(r * 0.5, -r * f, r, -r * 0.15 * f);
      c.quadraticCurveTo(r * 0.7, r * 0.1, r * 0.5, r * 0.15);
      c.quadraticCurveTo(r * 0.25, r * 0.05, 0, r * 0.4);
      c.quadraticCurveTo(-r * 0.25, r * 0.05, -r * 0.5, r * 0.15);
      c.quadraticCurveTo(-r * 0.7, r * 0.1, -r, -r * 0.15 * f);
      c.quadraticCurveTo(-r * 0.5, -r * f, 0, -r * 0.25);
      c.fill();
      break;
    }
    case 'balloon': {
      c.ellipse(0, 0, r * 0.8, r, 0, 0, 6.2832);
      c.fill();
      c.beginPath();
      c.moveTo(-r * 0.12, r);
      c.lineTo(r * 0.12, r);
      c.lineTo(0, r * 1.2);
      c.fill();
      c.globalAlpha *= 0.45;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(-r * 0.3, -r * 0.4, r * 0.18, r * 0.3, 0.5, 0, 6.2832);
      c.fill();
      break;
    }
    case 'heart':
      c.moveTo(0, r * 0.9);
      c.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.3, 0, -r * 0.5);
      c.bezierCurveTo(r * 0.7, -r * 1.3, r * 1.6, -r * 0.2, 0, r * 0.9);
      c.fill();
      break;
    default: {
      // Four-point star.
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const d = i % 2 ? r * 0.28 : r;
        if (i) c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        else c.moveTo(d, 0);
      }
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}
