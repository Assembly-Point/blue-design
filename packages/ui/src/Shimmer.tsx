/**
 * Shimmer.tsx: a glint that passes over text while it is new or still working.
 *
 * Where it lives: packages/ui, a text element any app can use next to a label, a status or a
 * heading. It replaces the old "magic" section: it is a generic element, not a special effect.
 *
 * What it gives you: a span whose text carries a pearl glint (blue-design-shimmer). active turns the
 * glint on or off, so the same element can show "Writing your description" while work runs and
 * plain text when it is done. Reduced motion keeps the colours and stops the sweep.
 *
 * Worth knowing: the text stays the real content for screen readers, the glint is only colour.
 * Use it for a state, never as decoration on an idle screen.
 */
import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export interface ShimmerProps extends HTMLAttributes<HTMLSpanElement> {
  /** The glint runs while true (for example while a task is working). */
  active?: boolean;
}

export function Shimmer({ active = true, className, children, ...rest }: ShimmerProps) {
  return (
    <span className={cn(active && 'blue-design-shimmer', className)} {...rest}>
      {children}
    </span>
  );
}
