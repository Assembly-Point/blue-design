import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { Level } from './store';

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export const surface =
  'bg-[var(--ap-surface)] text-[var(--ap-text)] border border-[var(--ap-border)]';
export const muted = 'text-[var(--ap-text-muted)]';

export const hoverBg = 'hover:bg-[color-mix(in_srgb,var(--ap-text)_8%,transparent)]';

export const levelColor: Record<Level, string> = {
  info: 'var(--ap-accent)',
  success: 'var(--ap-ok)',
  warning: 'var(--ap-warn)',
  error: 'var(--ap-danger)',
};

export const levelIcon = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
} as const;

export function LevelIcon({ level, className = 'size-5' }: { level: Level; className?: string }) {
  const I = levelIcon[level];
  return (
    <I className={cx('shrink-0', className)} style={{ color: levelColor[level] }} aria-hidden />
  );
}

interface BtnProps extends ComponentProps<'button'> {
  icon: ReactNode;
  tone?: 'plain' | 'primary' | 'danger';
  /** Icon-only buttons need an aria-label. */
  iconOnly?: boolean;
}

const tones = {
  plain:
    'border-[var(--ap-border)] bg-transparent text-[var(--ap-text)] hover:bg-[color-mix(in_srgb,var(--ap-text)_8%,transparent)]',
  primary:
    'border-transparent bg-[var(--ap-accent-solid)] text-[var(--ap-accent-text)] hover:brightness-110',
  danger:
    'border-transparent bg-[var(--ap-danger)] text-[var(--ap-accent-text)] hover:brightness-110',
} as const;

/** Every button carries an icon. Colour changes on hover, never size. */
export function Btn({ icon, tone = 'plain', iconOnly, className, children, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex min-h-9 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        iconOnly && 'min-w-9 px-0',
        tones[tone],
        className,
      )}
    >
      {icon}
      {!iconOnly && children}
    </button>
  );
}
