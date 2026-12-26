/**
 * HoldButton.tsx: a button that fires only after being held, for actions that cannot be taken back
 * (start a machine, erase, send).
 *
 * Where it lives: packages/ui. The fill shows the progress; releasing, leaving the button, losing
 * focus or disabling it cancels. It fires once per press and never through a click. Space and Enter
 * hold it from the keyboard.
 */
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from './cn';

export const HOLD_MS = 1200;

export interface HoldButtonProps {
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'primary' | 'danger';
  disabled?: boolean;
  onFire: () => void;
  holdMs?: number;
  className?: string;
}

export function HoldButton({
  children,
  icon,
  variant = 'primary',
  disabled = false,
  onFire,
  holdMs = HOLD_MS,
  className,
}: HoldButtonProps) {
  const [fill, setFill] = useState(0);
  const timer = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  // The latest props, so a timer that fires later sees the current disabled state and handler.
  const latest = useRef({ disabled, onFire });
  useEffect(() => {
    latest.current = { disabled, onFire };
  });

  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    timer.current = null;
    frame.current = null;
    setFill(0);
  };

  const begin = () => {
    if (latest.current.disabled || timer.current !== null) return;
    const began = performance.now();
    const step = (at: number) => {
      const progress = Math.min(1, (at - began) / holdMs);
      setFill(progress);
      if (progress < 1) frame.current = window.requestAnimationFrame(step);
    };
    frame.current = window.requestAnimationFrame(step);
    timer.current = window.setTimeout(() => {
      cancel();
      if (!latest.current.disabled) latest.current.onFire();
    }, holdMs);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: cancel only touches refs and a setter.
  useEffect(() => {
    if (disabled) cancel();
  }, [disabled]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: unmount only.
  useEffect(() => () => cancel(), []);

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        'relative inline-flex min-h-12 w-full select-none items-center justify-center gap-2 overflow-hidden rounded-blue-design-sm border-0 px-4 text-base font-semibold touch-none',
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc disabled:cursor-default disabled:opacity-(--ap-disabled-opacity)',
        variant === 'danger' ? 'bg-bad-solid text-on-bad' : 'bg-acc-solid text-acc-fg',
        className,
      )}
      style={{ '--hold': fill } as CSSProperties}
      onPointerDown={(event) => {
        if (event.button === 0) begin();
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(event) => event.preventDefault()}
      onBlur={cancel}
      onKeyDown={(event) => {
        if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
          event.preventDefault();
          begin();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === ' ' || event.key === 'Enter') cancel();
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-black/30"
        style={{ transform: 'scaleX(var(--hold))' }}
      />
      <span className="relative inline-flex items-center gap-2">
        {icon && (
          <span aria-hidden="true" className="[&>svg]:size-5">
            {icon}
          </span>
        )}
        {children}
      </span>
    </button>
  );
}
