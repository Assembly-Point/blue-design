import type { ReactNode } from 'react';
import { cn } from './cn';

// left %, top %, size px, delay s: spread around the perimeter, just outside the border.
const SPARKS: [number, number, number, number][] = [
  [6, -22, 9, 0],
  [28, -30, 12, 0.5],
  [55, -20, 8, 1.1],
  [82, -28, 11, 0.3],
  [101, 30, 9, 0.8],
  [97, 118, 12, 1.4],
  [70, 130, 8, 0.2],
  [40, 124, 11, 1],
  [12, 128, 9, 1.7],
  [-3, 50, 10, 0.6],
];

export interface MagicOutlineProps {
  /** Turns the pearl outline, glow and sparkles on (for example while voice chat listens). */
  active: boolean;
  className?: string;
  children: ReactNode;
}

export function MagicOutline({ active, className, children }: MagicOutlineProps) {
  return (
    <div className={cn('apds-magic', className)} data-on={active}>
      {children}
      {SPARKS.map(([left, top, size, delay]) => (
        <i
          key={`${left}-${top}`}
          aria-hidden
          className="apds-spark"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}
