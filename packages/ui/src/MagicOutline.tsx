/**
 * MagicOutline.tsx: the shimmering pearl border that wraps a field while it is "live".
 *
 * Where it lives: packages/ui, used by Input (magic mode) and by any voice or AI surface
 * that should look alive while it listens or works.
 *
 * What it gives you: MagicOutline draws a rainbow-tinted outline with sparkles and ripples
 * around its children. active turns the effect on. getLevel (0 to 1, read every frame) makes
 * the ripples stronger with the voice; without it the outline breathes on its own.
 *
 * Worth knowing: it draws on a canvas laid over the children with a PAD of 48 px around
 * them, so keep the wrapped content in normal flow. It stops drawing when active is false,
 * and it is a visual cue only: it carries no meaning for screen readers.
 */
import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from './cn';

const PAD = 48;
const COLORS = ['#ff8fd0', '#78d2ff', '#af8cff', '#82f0c8', '#ffd7a0'];
const RIPPLE_MS = 1100;
const color = (i: number) => COLORS[i % COLORS.length] as string;

export interface MagicOutlineProps {
  /** Turns the shimmering outline, ripples and sparkles on (for example while voice chat listens). */
  active: boolean;
  /** Voice loudness from 0 to 1, read every frame. Without it the outline breathes on its own. */
  getLevel?: () => number;
  className?: string;
  children: ReactNode;
}

interface Ripple {
  born: number;
  power: number;
  color: string;
}
interface Spark {
  born: number;
  x: number;
  y: number;
  size: number;
  life: number;
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r0: number,
) {
  const r = Math.max(0, Math.min(r0, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// A random point on the edge, as a fraction so it follows the box when it grows.
function edgePoint() {
  const d = Math.random() * 4;
  if (d < 1) return { x: d, y: 0 };
  if (d < 2) return { x: 1, y: d - 1 };
  if (d < 3) return { x: 3 - d, y: 1 };
  return { x: 0, y: 4 - d };
}

/**
 * The magic outline, drawn like vvd-photo-metadata's voice box: a pearl and white conic ring that turns,
 * a glow and ripples that follow the voice, and four-point sparkles on the edge. One canvas over the
 * field, so nothing moves or gets clipped.
 */
export function MagicOutline({ active, getLevel, className, children }: MagicOutlineProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const read = useRef(getLevel);
  read.current = getLevel;

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    const g = cv?.getContext('2d');
    if (!active || !el || !cv || !g) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ripples: Ripple[] = [];
    let sparks: Spark[] = [];
    let level = 0;
    let lastRipple = 0;
    let count = 0;
    let raf = 0;

    const paint = (t: number) => {
      raf = requestAnimationFrame(paint);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const W = w + 2 * PAD;
      const H = h + 2 * PAD;
      const dpr = window.devicePixelRatio || 1;
      const field = el.firstElementChild as HTMLElement | null;
      const radius = (field && Number.parseFloat(getComputedStyle(field).borderTopLeftRadius)) || 8;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);

      const heard = read.current
        ? read.current()
        : 0.35 + 0.3 * Math.sin(t / 420) * Math.sin(t / 1300);
      level += (heard - level) * (heard > level ? 0.45 : 0.08);

      const angle = calm ? 0 : t / 900;
      let ring: CanvasGradient;
      if (g.createConicGradient) {
        ring = g.createConicGradient(angle, W / 2, H / 2);
        for (let i = 0; i <= COLORS.length * 2; i++) {
          ring.addColorStop(i / (COLORS.length * 2), i % 2 ? '#ffffff' : color(i / 2));
        }
      } else {
        ring = g.createLinearGradient(0, 0, W, H);
        for (let i = 0; i < COLORS.length; i++)
          ring.addColorStop(i / (COLORS.length - 1), color(i));
      }
      g.strokeStyle = ring;
      g.shadowColor = color(Math.floor(t / 700));
      g.shadowBlur = 8 + 26 * level;
      g.lineWidth = 2 + 3 * level;
      roundRect(g, PAD, PAD, w, h, radius);
      g.stroke();
      g.shadowBlur = 0;
      if (calm) return;

      if (level > 0.18 && t - lastRipple > 420 - 260 * level) {
        lastRipple = t;
        ripples.push({ born: t, power: level, color: color(count++) });
      }
      ripples = ripples.filter((p) => t - p.born < RIPPLE_MS);
      for (const p of ripples) {
        const age = (t - p.born) / RIPPLE_MS;
        const grow = (PAD - 4) * (1 - (1 - age) ** 2);
        g.globalAlpha = (1 - age) * (0.35 + 0.65 * p.power);
        g.strokeStyle = p.color;
        g.lineWidth = 1 + 4 * p.power * (1 - age);
        roundRect(g, PAD - grow, PAD - grow, w + 2 * grow, h + 2 * grow, radius + grow);
        g.stroke();
      }

      if (Math.random() < 0.18 + level) {
        const at = edgePoint();
        sparks.push({
          born: t,
          x: at.x,
          y: at.y,
          size: 2 + Math.random() * 4 + 6 * level,
          life: 500 + Math.random() * 600,
        });
      }
      sparks = sparks.filter((s) => t - s.born < s.life);
      g.fillStyle = '#ffffff';
      g.shadowBlur = 8;
      sparks.forEach((s, n) => {
        const shine = Math.sin((Math.PI * (t - s.born)) / s.life);
        const r = s.size * shine;
        const x = PAD + s.x * w;
        const y = PAD + s.y * h;
        g.globalAlpha = shine;
        g.shadowColor = color(n);
        g.beginPath(); // a four-point star
        g.moveTo(x, y - r);
        g.quadraticCurveTo(x, y, x + r, y);
        g.quadraticCurveTo(x, y, x, y + r);
        g.quadraticCurveTo(x, y, x - r, y);
        g.quadraticCurveTo(x, y, x, y - r);
        g.fill();
      });
      g.globalAlpha = 1;
      g.shadowBlur = 0;
    };

    raf = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(raf);
      g.clearRect(0, 0, cv.width, cv.height);
    };
  }, [active]);

  return (
    <div ref={host} className={cn('apds-magic', className)} data-on={active}>
      {children}
      {active && (
        <canvas
          ref={canvas}
          aria-hidden
          className="apds-magic-canvas"
          style={{ left: -PAD, top: -PAD, width: 'calc(100% + 96px)', height: 'calc(100% + 96px)' }}
        />
      )}
    </div>
  );
}
