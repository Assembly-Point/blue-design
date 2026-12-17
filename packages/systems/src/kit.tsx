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
  'acc-solid': 'accent-solid',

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
