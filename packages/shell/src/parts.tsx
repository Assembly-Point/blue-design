/**
 * parts.tsx: the basic controls of the shell (button, switch and settings row), in the Blue Design style.
 *
 * Context: the shell screens (Settings, Security, About, the mixer) are built from the same few
 * controls, so they look and behave alike and follow the theme tokens.
 * What it implements: Btn (a button that always has an icon, with an optional label and the danger
 * or primary tone), Switch (an on/off control that is a real switch for assistive tech), and Row
 * (a labelled line with an icon and a control on the right, used in lists of settings).
 * The Settings window, About and SecurityPanel all import these parts.
 * Gotcha: Btn is for icon-led actions. Icon-only buttons must set aria-label, as its prop note says.
 */
import { useLocale } from '@blue-design/i18n/core';
import { useButtonLabelFit } from '@blue-design/ui';
import { type ButtonHTMLAttributes, type ReactNode, useRef } from 'react';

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
  // Keeps the width when the label changes (Copy for AI, then Copied) so the button never shrinks.
  const { locale } = useLocale();
  const boxRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  useButtonLabelFit(boxRef, labelRef, locale);
  return (
    <button
      ref={boxRef}
      type={type}
      data-labelled={label ? '' : undefined}
      className={`aps-btn ${className ?? ''}`}
      data-tone={tone}
      data-active={active || undefined}
      aria-label={label ? undefined : rest['aria-label']}
      {...rest}
    >
      {icon}
      {label && <span ref={labelRef}>{label}</span>}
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
