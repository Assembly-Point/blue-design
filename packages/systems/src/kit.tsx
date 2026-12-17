import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

const FALLBACK: Record<string, string> = {
  bg: '#0d1117',
  panel: '#151b23',
  line: '#262e38',
  fg: '#e6edf3',
  mute: '#8b949e',
  acc: '#2f81f7',
  'acc-fg': '#ffffff',
  ok: '#3fb950',
  warn: '#d29922',
  bad: '#f85149',
};

/** Token reference: --ap-* first, then the shipped --apds-* theme, then a literal. */
export function tk(name: keyof typeof FALLBACK | string): string {
  return `var(--ap-${name}, var(--apds-${name}, ${FALLBACK[name] ?? 'currentColor'}))`;
}

export const frosted: CSSProperties = {
  background: 'color-mix(in srgb, var(--ap-panel, var(--apds-panel, #151b23)) 78%, transparent)',
  backdropFilter: 'blur(14px) saturate(1.3)',
  WebkitBackdropFilter: 'blur(14px) saturate(1.3)',
  border: `1px solid ${tk('line')}`,
};

export const card: CSSProperties = {
  background: tk('panel'),
  border: `1px solid ${tk('line')}`,
  borderRadius: 'var(--ap-radius, var(--apds-radius, 10px))',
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
        borderRadius: 'var(--ap-radius-sm, var(--apds-radius-sm, 8px))',
        border: `1px solid ${on ? 'transparent' : tk('line')}`,
        background: on ? tk('acc') : 'transparent',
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
export function pick<T extends Record<string, string>>(m: { fr: T; en: T }, lang: Lang): T {
  return m[lang] ?? m.en;
}

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}
