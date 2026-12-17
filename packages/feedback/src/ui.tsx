import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { Level } from './store';

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export const surface =
  'bg-[var(--apds-panel,var(--ap-surface,#ffffff))] text-[var(--apds-fg,var(--ap-text,#18181b))] border border-[var(--apds-line,var(--ap-border,#d4d4d8))]';
export const muted = 'text-[var(--apds-mute,var(--ap-text-muted,#52525b))]';

export const hoverBg = 'hover:bg-[color-mix(in_srgb,var(--apds-fg,#18181b)_8%,transparent)]';

export const levelColor: Record<Level, string> = {
  info: 'var(--apds-acc,var(--ap-info,#2563eb))',
  success: 'var(--apds-ok,var(--ap-success,#15803d))',
  warning: 'var(--apds-warn,var(--ap-warning,#b45309))',
  error: 'var(--apds-bad,var(--ap-danger,#b91c1c))',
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
    'border-[var(--apds-line,var(--ap-border,#d4d4d8))] bg-transparent text-[var(--apds-fg,var(--ap-text,#18181b))] hover:bg-[color-mix(in_srgb,var(--apds-fg,#18181b)_8%,transparent)]',
  primary:
    'border-transparent bg-[var(--apds-acc,var(--ap-accent,#2563eb))] text-[var(--apds-acc-fg,var(--ap-on-accent,#ffffff))] hover:brightness-110',
  danger:
    'border-transparent bg-[var(--apds-bad,var(--ap-danger,#b91c1c))] text-[var(--apds-acc-fg,var(--ap-on-accent,#ffffff))] hover:brightness-110',
} as const;

/** Every button carries an icon. Colour changes on hover, never size. */
export function Btn({ icon, tone = 'plain', iconOnly, className, children, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex min-h-9 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apds-acc,var(--ap-accent,#2563eb))]',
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
