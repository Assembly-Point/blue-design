/**
 * Chip.tsx: a small rounded tag that can be switched on and off, removed, or both.
 *
 * Where it lives: packages/ui, imported from @blue-design/ui. Badge is a static label; a Chip is
 * something the person acts on: a filter that is on, a persona that is picked, a tag on an item.
 *
 * What it gives you:
 * - Toggle: <Chip pressed={on} onPressedChange={setOn}>Organic</Chip> (a button with aria-pressed).
 * - Removable: <Chip onRemove={() => drop(id)} removeLabel="Remove Organic">Organic</Chip>.
 * - Plain: neither prop, a static tag in the same look.
 * icon goes before the text; give toggle chips one, as every button in Blue Design carries an icon. ChipGroup wraps a set with a label and lets them wrap on small screens.
 *
 * Worth knowing: a removable chip has its own remove button with its own accessible name, so a
 * toggle chip can be removable too and the two actions never share one target. Delete or Backspace
 * on a focused removable chip removes it, like in tag inputs. Pressed changes colour only, never
 * size, so a row of chips does not shift.
 */
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from './cn';

export interface ChipProps {
  children: ReactNode;
  icon?: ReactNode;
  /** Makes the chip a toggle button. */
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Adds a remove button. */
  onRemove?: () => void;
  /** Accessible name of the remove button, for example "Remove Organic". Required with onRemove. */
  removeLabel?: string;
  disabled?: boolean;
  className?: string;
}

const base =
  'inline-flex max-w-full items-center gap-1 rounded-full border text-sm transition-colors max-md:min-h-9 pointer-coarse:min-h-9';

export function Chip({
  children,
  icon,
  pressed,
  onPressedChange,
  onRemove,
  removeLabel,
  disabled = false,
  className,
}: ChipProps) {
  const toggle = pressed !== undefined;
  const look = cn(
    base,
    pressed
      ? 'border-acc bg-acc/15 text-acc'
      : // Something you can act on gets the 3:1 field edge; a static tag keeps the hairline.
        cn('bg-bg text-fg', toggle || onRemove ? 'border-field' : 'border-line'),
    disabled && 'opacity-50',
    className,
  );
  const iconSlot = icon && <span className="shrink-0 [&>svg]:size-3.5">{icon}</span>;
  const text = <span className="min-w-0 break-words">{children}</span>;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (onRemove && !disabled && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      onRemove();
    }
  };

  const remove = onRemove && (
    <button
      type="button"
      aria-label={removeLabel}
      disabled={disabled}
      onClick={onRemove}
      onKeyDown={onKeyDown}
      className="-my-1 grid size-6 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-fg/10 hover:text-fg active:bg-fg/20 disabled:pointer-events-none max-md:size-8 pointer-coarse:size-8"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="m4 4 8 8M12 4l-8 8" />
      </svg>
    </button>
  );

  if (toggle) {
    return (
      <span className={cn(look, 'pr-1', !onRemove && 'p-0')}>
        <button
          type="button"
          aria-pressed={pressed}
          disabled={disabled}
          onClick={() => onPressedChange?.(!pressed)}
          onKeyDown={onKeyDown}
          className={cn(
            'inline-flex min-w-0 items-center gap-1 self-stretch rounded-full py-1 pl-3 transition-colors disabled:cursor-not-allowed',
            onRemove ? 'pr-1' : 'pr-3',
            pressed ? 'hover:bg-acc/10 active:bg-acc/20' : 'hover:bg-fg/5 active:bg-fg/10',
          )}
        >
          {iconSlot}
          {text}
        </button>
        {remove}
      </span>
    );
  }

  return (
    <span className={cn(look, 'py-1 pl-3', onRemove ? 'pr-1' : 'pr-3')}>
      {iconSlot}
      {text}
      {remove}
    </span>
  );
}

export interface ChipGroupProps {
  /** Names the set for screen readers. */
  label: string;
  children: ReactNode;
  className?: string;
}

/** A labelled, wrapping row of chips. */
export function ChipGroup({ label, children, className }: ChipGroupProps) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {children}
    </div>
  );
}
