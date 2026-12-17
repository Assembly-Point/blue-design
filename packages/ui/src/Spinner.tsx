/**
 * Spinner.tsx: every loading indicator APDS ships, in one component.
 *
 * Where it lives: packages/ui. Buttons use a small Spinner while loading, and apps use the
 * larger ones for whole-page or panel waits. The SPINNER_KINDS list below is the single
 * source for the gallery and for the variant catalogue, so keep new kinds in that list.
 *
 * What it gives you: <Spinner kind="ring" tone="accent" size={48} /> with several kinds
 * (comet ring, dual ring, stretch ring and more) and three tones (rainbow, accent, mono).
 * Each kind has a cursor mode in SPINNER_CURSOR, so the spinner reacts to the pointer
 * (follows it, avoids it, tilts...) through trackCursor from cursor.ts.
 *
 * Worth knowing: count says how many child elements the CSS expects for that kind, and 0
 * means the kind draws an SVG instead. sparkleBurst from ripple.ts fires on some kinds.
 */
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from './cn';
import { type CursorMode, trackCursor } from './cursor';
import { sparkleBurst } from './ripple';

export type SpinnerTone = 'rainbow' | 'accent' | 'mono';

interface SpinnerKindMeta {
  id: string;
  name: string;
  note: string;
  /** Number of child elements the CSS expects. 0 means the kind draws an SVG instead. */
  count: number;
}

/** Every loader APDS ships. Order is the order of the gallery. */
export const SPINNER_KINDS = [
  { id: 'ring', name: 'Comet ring', note: 'A gradient tail chasing its head.', count: 1 },
  { id: 'dual', name: 'Dual ring', note: 'Two arcs spinning against each other.', count: 2 },
  {
    id: 'material',
    name: 'Stretch ring',
    note: 'An arc that grows and shrinks as it turns.',
    count: 0,
  },
  { id: 'dots', name: 'Rainbow wheel', note: 'Twelve dots fading around a circle.', count: 12 },
  { id: 'bounce', name: 'Bouncing dots', note: 'Three dots that squash and stretch.', count: 3 },
  { id: 'bars', name: 'Equalizer', note: 'Five bars dancing out of phase.', count: 5 },
  { id: 'orbit', name: 'Orbits', note: 'Three planets on their own tracks.', count: 3 },
  { id: 'atom', name: 'Atom', note: 'A nucleus and three tilted electron orbits.', count: 4 },
  { id: 'ripple', name: 'Ripple', note: 'Rings that expand and fade, in three colours.', count: 3 },
  { id: 'pulse', name: 'Pulse', note: 'An orb that breathes and changes colour.', count: 1 },
  { id: 'grid', name: 'Cube wave', note: 'A 3 by 3 grid shrinking in a diagonal wave.', count: 9 },
  { id: 'flip', name: 'Flip', note: 'A tile flipping through four colours.', count: 1 },
  { id: 'fold', name: 'Folding cube', note: 'Four panels folding into place.', count: 4 },
  { id: 'morph', name: 'Morph', note: 'A gradient blob changing shape as it turns.', count: 1 },
  { id: 'heart', name: 'Heartbeat', note: 'A heart that beats and shifts hue.', count: 0 },
  { id: 'triangle', name: 'Triangle trace', note: 'A light running around a triangle.', count: 0 },
  { id: 'square', name: 'Square trace', note: 'A light running around a square.', count: 0 },
  { id: 'dna', name: 'Helix', note: 'Two strands of dots twisting past each other.', count: 8 },
  { id: 'radar', name: 'Radar', note: 'A sweep that lights up blips.', count: 4 },
  {
    id: 'ball',
    name: 'Bouncing ball',
    note: 'A ball with a shadow that squashes on landing.',
    count: 2,
  },
  { id: 'clock', name: 'Clock', note: 'Two hands at different speeds.', count: 3 },
  { id: 'pacman', name: 'Chomper', note: 'A hungry circle eating a trail of dots.', count: 4 },
  { id: 'spiral', name: 'Galaxy', note: 'Sixteen stars along a spinning spiral.', count: 16 },
] as const satisfies readonly SpinnerKindMeta[];

export type SpinnerKind = (typeof SPINNER_KINDS)[number]['id'];

/** How each spinner behaves around the pointer by default. */
export const SPINNER_CURSOR: Record<SpinnerKind, CursorMode> = {
  ring: 'follow',
  dual: 'orbit',
  material: 'attract',
  dots: 'avoid',
  bounce: 'avoid',
  bars: 'grow',
  orbit: 'follow',
  atom: 'tilt',
  ripple: 'attract',
  pulse: 'grow',
  grid: 'shrink',
  flip: 'axis',
  fold: 'avoid',
  morph: 'follow',
  heart: 'grow',
  triangle: 'trace',
  square: 'trace',
  dna: 'tilt',
  radar: 'hands',
  ball: 'avoid',
  clock: 'hands',
  pacman: 'aim',
  spiral: 'attract',
};

export interface SpinnerProps {
  kind?: SpinnerKind;
  /** Pixels, or any CSS length. */
  size?: number | string;
  /** rainbow cycles through colours, accent follows the theme, mono follows the text colour. */
  tone?: SpinnerTone;
  /** Accessible name, read by screen readers. */
  label?: string;
  className?: string;
  /** Pointer behaviour: its own default (auto), a specific one, or off. Hover holds it still and big, tap or click lets it run. */
  react?: CursorMode | 'auto' | 'off';
}

const HEART =
  'M12 21s-7-4.6-9.5-9C.8 8.5 3 5 6.5 5 9 5 11 6.5 12 8c1-1.5 3-3 5.5-3C21 5 23.2 8.5 21.5 12 19 16.4 12 21 12 21z';

function svgFor(kind: SpinnerKind): ReactNode {
  switch (kind) {
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d={HEART} />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path className="sp-ghost" pathLength={100} d="M12 3 22 20.5H2Z" />
          <path pathLength={100} d="M12 3 22 20.5H2Z" />
        </svg>
      );
    case 'square':
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect className="sp-ghost" pathLength={100} x="3" y="3" width="18" height="18" rx="3" />
          <rect pathLength={100} x="3" y="3" width="18" height="18" rx="3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 50 50" aria-hidden>
          <circle cx="25" cy="25" r="20" pathLength={100} />
        </svg>
      );
  }
}

/** A loading indicator. Pure CSS, themeable, reacts to the pointer, and pops when tapped. */
export function Spinner({
  kind = 'ring',
  size = 40,
  tone = 'rainbow',
  label = 'Loading',
  className,
  react = 'auto',
}: SpinnerProps) {
  const meta = SPINNER_KINDS.find((k) => k.id === kind) ?? SPINNER_KINDS[0];
  const mode: CursorMode =
    react === 'auto' ? SPINNER_CURSOR[meta.id] : react === 'off' ? 'follow' : react;
  const wrap = useRef<HTMLSpanElement>(null);
  const [hue, setHue] = useState(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const live = react !== 'off';
  useEffect(() => {
    if (!live || !wrap.current) return;
    return trackCursor(wrap.current, () => modeRef.current, kind);
  }, [live, kind]);

  const runTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(runTimer.current), []);

  // Hover holds the spinner still and big; a tap or click lets it run for a moment.
  const pop = (e: React.PointerEvent | React.KeyboardEvent) => {
    setHue((h) => h + 70 + Math.random() * 80);
    const w = wrap.current;
    if (!w || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    w.dataset.run = '1';
    window.clearTimeout(runTimer.current);
    runTimer.current = window.setTimeout(() => {
      delete w.dataset.run;
    }, 1800);
    const r = w.getBoundingClientRect();
    const x = 'clientX' in e ? e.clientX : r.left + r.width / 2;
    const y = 'clientY' in e ? e.clientY : r.top + r.height / 2;
    sparkleBurst(x, y, 9);
  };

  const children: ReactNode =
    meta.count === 0
      ? svgFor(meta.id)
      : Array.from({ length: meta.count }, (_, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed list of identical decorations
            key={i}
            style={
              {
                '--i': i,
                '--d': (i % 3) + Math.floor(i / 3),
                scale: meta.id === 'grid' ? `var(--s${i}, 1)` : undefined,
              } as CSSProperties
            }
          />
        ));
  return (
    <span
      ref={wrap}
      className="apds-sp-wrap"
      style={{ filter: hue ? `hue-rotate(${hue}deg)` : undefined }}
      onPointerDown={pop}
    >
      <span
        // biome-ignore lint/a11y/useSemanticElements: a status indicator that is also a tap target
        role="status"
        aria-label={label}
        className={cn('apds-sp', `apds-sp--${tone}`, `sp-${meta.id}`, className)}
        style={{ '--sp-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}
