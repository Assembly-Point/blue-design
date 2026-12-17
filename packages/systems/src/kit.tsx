/**
 * kit.tsx: the small shared building blocks (token helpers, a button, card styles) every system uses
 *
 * Context: the systems (assistant, save, map and so on) must look like one product. Rather than
 * each system styling its own button and card, they all start from this kit, which reads only the
 * APDS design tokens (--ap-* CSS variables), so a skin, dark mode or the yellow filter applies to
 * every system at once.
 * What it implements: tk(role) turns a short role name (panel, line, fg, mute, acc, acc-fg, bad and so on)
 * into the canonical token. frosted and card are the shared surface styles. Btn is the button: it always
 * shows an icon, marks the pressed state with aria-pressed, and changes colour only on hover and press.
 * pick() chooses the French or English side of a bilingual message set. VariantMeta is the shape every
 * system's variants file follows (see variants.ts).
 * Gotcha: a disabled Btn keeps its look but shows a not-allowed cursor and half opacity.
 */
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

const ROLE: Record<string, string> = {
  panel: 'surface',
  line: 'border',
  fg: 'text',
  mute: 'text-muted',
  acc: 'accent',
  'acc-fg': 'accent-text',
  'acc-solid': 'accent-solid',
  bad: 'danger',
};

/** Token reference by short role name (panel, line, fg, mute, acc ...), resolved to the canonical --ap-* token. */
export function tk(name: string): string {
  return `var(--ap-${ROLE[name] ?? name})`;
}

export const frosted: CSSProperties = {
  background: 'color-mix(in srgb, var(--ap-surface) 78%, transparent)',
  backdropFilter: 'blur(14px) saturate(1.3)',
  WebkitBackdropFilter: 'blur(14px) saturate(1.3)',
  border: `1px solid ${tk('line')}`,
};

export const card: CSSProperties = {
  background: tk('panel'),
  border: `1px solid ${tk('line')}`,
  borderRadius: 'var(--ap-radius-md)',
  color: tk('fg'),
  padding: 12,
};

export interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  primary?: boolean;
  pressed?: boolean;
}

/** Every button carries an icon; hover and press change colour only. */
export function Btn({ icon, primary, pressed, children, style, ...rest }: BtnProps) {
  const on = primary || pressed;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      {...rest}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: children ? '6px 12px' : 8,
        minHeight: 36,
        minWidth: 36,
        justifyContent: 'center',
        borderRadius: 'var(--ap-radius-sm)',
        border: `1px solid ${on ? 'transparent' : tk('line')}`,
        background: on ? tk('acc-solid') : 'transparent',
        color: on ? tk('acc-fg') : tk('fg'),
        font: 'inherit',
        fontSize: 14,
        cursor: rest.disabled ? 'not-allowed' : 'pointer',
        opacity: rest.disabled ? 0.5 : 1,
        ...style,
      }}
    >
      <span aria-hidden style={{ display: 'inline-flex' }}>
        {icon}
      </span>
      {children}
    </button>
  );
}

export type Lang = 'fr' | 'en';

/** Pick a message set: `pick(msgs, lang).key`. */
export function pick<T>(m: { fr: T; en: T }, lang: Lang): T {
  return m[lang] ?? m.en;
}

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}
