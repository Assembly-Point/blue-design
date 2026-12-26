/**
 * StatusPill.tsx: a live status readout that can be pressed to act on it.
 *
 * Where it lives: packages/ui, for app headers: "Connected", "Connection lost", "2 jobs". Badge is a
 * static label; a StatusPill says how something is doing now and, with onClick, is a button that opens
 * the place where it can be fixed. A status that can fail must always pass onClick.
 *
 * Worth knowing: the pill is the only fully round control in Blue Design (buttons and fields use the
 * small radius), so a pill always reads as "status". The tone is told by the icon as well as colour.
 * The label is a polite live region, so changes are announced.
 */
import type { ReactNode } from 'react';
import { cn } from './cn';

export type StatusTone = 'neutral' | 'ok' | 'warn' | 'bad';

export interface StatusPillProps {
  tone?: StatusTone;
  /** Icon that says the state by shape, not only colour. */
  icon?: ReactNode;
  children: ReactNode;
  /** Makes the pill a button. */
  onClick?: () => void;
  /** Tooltip and accessible hint of what pressing it does. */
  actionLabel?: string;
  /** Keep only the icon on narrow screens; the text stays for screen readers. */
  compact?: boolean;
  className?: string;
}

const tones: Record<StatusTone, string> = {
  neutral: 'border-line text-fg',
  ok: 'border-ok/60 bg-ok/10 text-ok-ink',
  warn: 'border-warn/60 bg-warn/10 text-warn-ink',
  bad: 'border-bad/60 bg-bad/10 text-bad-ink',
};

export function StatusPill({
  tone = 'neutral',
  icon,
  children,
  onClick,
  actionLabel,
  compact = false,
  className,
}: StatusPillProps) {
  const look = cn(
    'inline-flex min-h-9 max-w-full items-center justify-center gap-2 rounded-full border px-3 text-sm font-medium',
    tones[tone],
    onClick &&
      'cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc pointer-coarse:min-h-11 pointer-coarse:min-w-11',
    className,
  );
  const iconAndLabel = (
    <>
      {icon && (
        <span aria-hidden="true" className="shrink-0 [&>svg]:size-4">
          {icon}
        </span>
      )}
      <span role="status" className={cn('truncate', compact && 'max-sm:sr-only')}>
        {children}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" className={look} onClick={onClick} title={actionLabel}>
      {iconAndLabel}
    </button>
  ) : (
    <span className={look}>{iconAndLabel}</span>
  );
}
