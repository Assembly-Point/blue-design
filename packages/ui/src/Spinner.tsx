import type { CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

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

export interface SpinnerProps {
  kind?: SpinnerKind;
  /** Pixels, or any CSS length. */
  size?: number | string;
  /** rainbow cycles through colours, accent follows the theme, mono follows the text colour. */
  tone?: SpinnerTone;
  /** Accessible name, read by screen readers. */
  label?: string;
  className?: string;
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

/** A loading indicator. Pure CSS, themeable, follows reduced motion by slowing instead of stopping. */
export function Spinner({
  kind = 'ring',
  size = 40,
  tone = 'rainbow',
  label = 'Loading',
  className,
}: SpinnerProps) {
  const meta = SPINNER_KINDS.find((k) => k.id === kind) ?? SPINNER_KINDS[0];
  const children: ReactNode =
    meta.count === 0
      ? svgFor(meta.id)
      : Array.from({ length: meta.count }, (_, i) => (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed list of identical decorations
            key={i}
            style={{ '--i': i, '--d': (i % 3) + Math.floor(i / 3) } as CSSProperties}
          />
        ));
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('apds-sp', `apds-sp--${tone}`, `sp-${meta.id}`, className)}
      style={{ '--sp-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties}
    >
      {children}
    </span>
  );
}
