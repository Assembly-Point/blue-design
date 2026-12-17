import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Tone = 'danger' | 'primary';

export interface BtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Every button has an icon. */
  icon: ReactNode;
  /** Visible text. Omit for an icon-only button and set aria-label. */
  label?: string;
  tone?: Tone;
  active?: boolean;
}

export function Btn({ icon, label, tone, active, className, type = 'button', ...rest }: BtnProps) {
  return (
    <button
      type={type}
      className={`aps-btn ${className ?? ''}`}
      data-tone={tone}
      data-active={active || undefined}
      aria-label={label ? undefined : rest['aria-label']}
      {...rest}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="aps-switch"
      onClick={() => onChange(!checked)}
    />
  );
}

export function Row({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="aps-row">
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}
