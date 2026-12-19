/**
 * ui.tsx: the shared look of the feedback kit (surfaces, muted text, button and level styles).
 *
 * Where it lives: packages/feedback. Every component of the kit styles itself with these
 * constants, so the bell, the toasts, the sheets and the strips stay visually one family.
 *
 * What it gives you: cx() joins class names, surface and muted are the panel and secondary
 * text colours, hoverBg is the subtle hover fill, and levelColor and levelIcon map each level
 * (info, success, warning, error) to its colour and its icon. Btn is the small button used
 * inside the kit. LevelIcon draws the icon of a level.
 *
 * Worth knowing: colours come from the --ap-* CSS variables of the design tokens, never from
 * fixed hex values, so light, dark and every skin work without changes here.
 */
import { useLocale } from '@blue-design/i18n/core';
import { useButtonLabelFit } from '@blue-design/ui';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { type ComponentProps, type ReactNode, useRef } from 'react';
import type { Level } from './store';

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export const surface =
  'bg-[var(--ap-surface)] text-[var(--ap-text)] border border-[var(--ap-border)]';
export const muted = 'text-[var(--ap-text-muted)]';

export const hoverBg =
  'hover:bg-[color-mix(in_srgb,var(--ap-text)_8%,transparent)] active:bg-[color-mix(in_srgb,var(--ap-text)_16%,transparent)]';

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
    'border-[var(--ap-border)] bg-transparent text-[var(--ap-text)] hover:bg-[color-mix(in_srgb,var(--ap-text)_8%,transparent)] active:bg-[color-mix(in_srgb,var(--ap-text)_16%,transparent)]',
  primary:
    'border-transparent bg-[var(--ap-accent-solid)] text-[var(--ap-accent-text)] hover:brightness-110 active:brightness-90',
  danger:
    'border-transparent bg-[var(--ap-danger)] text-[var(--ap-accent-text)] hover:brightness-110 active:brightness-90',
} as const;

/**
 * Every button carries an icon. Colour changes on hover, never size. The icon and label sit at the
 * left edge and the width is locked to the longest label (Copy for AI, then Copied), so the button
 * never shrinks and the icon never moves.
 */
export function Btn({ icon, tone = 'plain', iconOnly, className, children, ...rest }: BtnProps) {
  const { locale } = useLocale();
  const boxRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  useButtonLabelFit(boxRef, labelRef, locale);
  return (
    <button
      ref={boxRef}
      type="button"
      {...rest}
      className={cx(
        'inline-flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium',
        iconOnly ? 'justify-center' : 'justify-start text-left',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        iconOnly && 'min-w-9 px-0',
        tones[tone],
        className,
      )}
    >
      {icon}
      {!iconOnly && <span ref={labelRef}>{children}</span>}
    </button>
  );
}
