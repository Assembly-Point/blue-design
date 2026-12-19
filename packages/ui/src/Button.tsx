/**
 * Button.tsx: the shared button every Blue Design app uses.
 *
 * Where it lives: packages/ui, the component kit that the apps (Folding, Hexalt, Storage,
 * Blue List and the others) import from @blue-design/ui. Buttons are the most used control, so
 * they are built once here and coloured from the theme tokens.
 *
 * What it gives you: four looks (primary, secondary, ghost, danger), a pearl prop that adds the
 * iridescent skin to any of them, an icon slot
 * (Blue Design puts an icon on every button), and a loading state that swaps the icon for a small
 * Spinner while the button stays disabled and marked aria-busy.
 *
 * Worth knowing: a button without children is icon-only, so it needs an aria-label. Each
 * press calls ripple() from ripple.ts: mouse clicks ripple from the pointer, keyboard presses
 * ripple from the centre. Icon and label are left-aligned, so the icon never moves when the label
 * changes (icon-only buttons stay centred). A label that changes (Copy for AI, then Copied) keeps the button's
 * width, and a longer label widens it once: text is never cut, see buttonLabel.ts.
 */

import { useLocale } from '@blue-design/i18n/core';
import { type ButtonHTMLAttributes, type ReactNode, type Ref, useCallback, useRef } from 'react';
import { useButtonLabelFit } from './buttonLabel';
import { useUiT } from './catalog';
import { cn } from './cn';
import { BUTTON_BORDER, CONTROL_SHADOW, FIELD_BORDER } from './controlEdge';
import { ripple } from './ripple';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** md is the default and always a 44 px touch target; sm is the dense escape hatch (36 px). */
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Every button carries an icon. Without children it becomes an icon-only button: set aria-label. */
  icon?: ReactNode;
  loading?: boolean;
  /** Touch size. The default md guarantees a 44 px target; use sm only in dense toolbars. */
  size?: ButtonSize;
  /** Pearl skin on top of any variant: an iridescent surface for the state that is on (a toggle, a selected choice). */
  pearl?: boolean;
  /** React 19 ref as a prop. Merged with the internal ref that keeps the label width, so both work. */
  ref?: Ref<HTMLButtonElement>;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-acc-solid text-acc-fg border-transparent hover:bg-acc-solid/85 active:bg-acc-solid/70',
  secondary:
    'bg-bg text-fg border-line hover:border-acc hover:text-acc hover:bg-acc/10 active:bg-acc/20',
  ghost: 'bg-transparent text-fg border-transparent hover:bg-fg/10 active:bg-fg/20',
  danger:
    'bg-bad-solid text-on-bad border-transparent hover:bg-bad-solid/90 active:bg-bad-solid/80',
};

const sizes: Record<ButtonSize, { text: string; icon: string }> = {
  md: { text: 'min-h-11 px-3 py-1.5', icon: 'size-11 p-0 [&>svg]:shrink-0' },
  sm: { text: 'px-3 py-1.5', icon: 'size-9 p-0 [&>svg]:shrink-0' },
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading,
  pearl = false,
  disabled,
  className,
  children,
  type = 'button',
  onPointerDown,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const t = useUiT();
  const { locale } = useLocale();
  const boxRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  // Keeps the width when the label changes, so neighbouring buttons never move.
  // A language change rewrites every label, so it starts a new lock instead of squeezing the new text.
  useButtonLabelFit(boxRef, labelRef, locale);
  // A caller's ref used to arrive in rest and replace boxRef, which silently broke the width lock.
  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      boxRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: HTMLButtonElement | null }).current = node;
    },
    [ref],
  );
  const hasLabel =
    children !== undefined && children !== null && children !== false && children !== '';
  return (
    <button
      ref={setRef}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      // Every press ripples from where it landed; keyboard presses ripple from the centre.
      onPointerDown={(e) => {
        ripple(e.currentTarget, e.clientX, e.clientY);
        onPointerDown?.(e);
      }}
      onClick={(e) => {
        if (e.detail === 0) ripple(e.currentTarget);
        onClick?.(e);
      }}
      className={cn(
        // whitespace-nowrap: a label takes more width before it ever takes a second line.
        'relative inline-flex items-center gap-2 rounded-blue-design-sm text-sm font-medium whitespace-nowrap',
        // Outlined buttons keep a 1px floor: in Soft studio economy mode the shadow is off too, and the
        // outline is all that separates them from the page. Filled and ghost buttons follow the skin exactly.
        variant === 'secondary' && !pearl ? FIELD_BORDER : BUTTON_BORDER,
        // Icon and label start at the left edge: when the label changes (Send, then Sending) or the
        // width is locked to the longest label, the icon stays put. Icon-only buttons stay centred.
        hasLabel ? 'justify-start text-left' : 'justify-center',
        'cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
        // pointer-events-none: a disabled button gets no hover, press or ripple, so it never looks clickable.
        'disabled:pointer-events-none disabled:opacity-(--ap-disabled-opacity)',
        pearl
          ? 'blue-design-pearl border-[color:var(--ap-pearl-edge)] active:brightness-90'
          : variants[variant],
        // Skin lift or bevel on filled and outlined buttons; ghost stays flat.
        !pearl && variant !== 'ghost' && CONTROL_SHADOW,
        // Icon-only: a square target like shadcn's. The text padding must not be there at all: cn() keeps both
        // classes, px-3 wins over p-0 and squeezes a 16 px icon down to 10 px.
        children ? sizes[size].text : sizes[size].icon,
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Spinner kind="ring" tone="mono" size={16} label={t('Ui.Button.Loading.Label')} />
      ) : (
        icon
      )}
      {hasLabel && <span ref={labelRef}>{children}</span>}
    </button>
  );
}
