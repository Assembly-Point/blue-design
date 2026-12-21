/**
 * Badge.tsx: a small status label shared by every app, styled after Chakra's Badge
 * (bold, small radius; subtle, solid and outline variants).
 *
 * Where it lives: packages/ui. Use it for a short state or count next to a title ("New", "Beta",
 * "3"). It is not interactive: use Button for anything clickable. Colour only; no hover state.
 * Pass icon for a state that must not rest on colour alone (a check for "Done", a triangle for "Warning").
 */
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone = 'neutral' | 'accent' | 'ok' | 'warn' | 'bad';
export type BadgeVariant = 'subtle' | 'solid' | 'outline';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  /** Small icon before the text, so the state is also told by shape and not by colour alone. Decorative: the text names the state. */
  icon?: ReactNode;
}

const STYLES: Record<BadgeVariant, Record<BadgeTone, string>> = {
  subtle: {
    neutral: 'bg-fg/10 text-fg',
    accent: 'bg-acc/15 text-acc',
    ok: 'bg-ok/15 text-ok-ink',
    warn: 'bg-warn/15 text-warn-ink',
    bad: 'bg-bad/15 text-bad-ink',
  },
  solid: {
    neutral: 'bg-fg text-bg',
    accent: 'bg-acc-solid text-acc-fg',
    ok: 'bg-ok text-bg',
    warn: 'bg-warn text-bg',
    bad: 'bg-bad-solid text-on-bad',
  },
  outline: {
    neutral: 'text-fg ring-1 ring-inset ring-current',
    accent: 'text-acc ring-1 ring-inset ring-current',
    ok: 'text-ok ring-1 ring-inset ring-current',
    warn: 'text-warn ring-1 ring-inset ring-current',
    bad: 'text-bad ring-1 ring-inset ring-current',
  },
};

export function Badge({
  tone = 'neutral',
  variant = 'subtle',
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'whitespace-nowrap rounded-sm px-1 text-[0.7rem] font-bold leading-normal',
        icon ? 'inline-flex items-center gap-1' : 'inline-block',
        STYLES[variant][tone],
        className,
      )}
      {...rest}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
