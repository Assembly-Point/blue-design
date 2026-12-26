/**
 * ScrubField.tsx: an inspector number field. Drag the label to scrub, drag the slider, or type.
 *
 * Where it lives: packages/ui/src/editor, ported from the Card Studio inspector. Use it in property
 * panels of editors; use Slider for a plain setting such as a volume.
 *
 * Behaviour: Shift while scrubbing is ten times finer; Shift+Arrow steps by 10x and Alt+Arrow by
 * 1/10 in the box; the reset button appears once the value differs from its default and always
 * keeps its space, so nothing jumps. Controlled: it stores nothing but the text being typed.
 */
import { RotateCcw } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useUiT } from '../catalog';
import { cn } from '../cn';
import { arrowValue, scrubbedValue } from './scrub-model';

export interface ScrubFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** Drawn inside the number box, for example "mm" or "°". */
  unit?: string;
  defaultValue?: number;
  disabled?: boolean;
  className?: string;
}

export function ScrubField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  defaultValue,
  disabled,
  className,
}: ScrubFieldProps) {
  const t = useUiT();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; value: number } | null>(null);
  // Null while not typing, so outside changes (a scrub, an undo) show at once.
  const [draft, setDraft] = useState<string | null>(null);
  const changed = defaultValue !== undefined && value !== defaultValue;

  return (
    <div className={cn('flex flex-col gap-1 text-sm text-fg', className)}>
      <div className="flex items-center justify-between gap-2">
        {/* The label is a drag handle; the input below carries the accessible name. */}
        <span
          aria-hidden
          className={cn(
            'min-w-0 flex-1 touch-none select-none break-words text-mute',
            !disabled && 'cursor-ew-resize',
          )}
          onPointerDown={(event) => {
            if (disabled) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            inputRef.current?.focus({ preventScroll: true });
            drag.current = { x: event.clientX, value };
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            onChange(
              scrubbedValue({
                startValue: drag.current.value,
                deltaPixels: event.clientX - drag.current.x,
                min,
                max,
                step,
                fine: event.shiftKey,
              }),
            );
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {label}
        </span>
        {defaultValue !== undefined && (
          <button
            type="button"
            aria-label={t('Ui.ScrubField.Reset.Action', { label })}
            title={t('Ui.ScrubField.Reset.Action', { label })}
            disabled={disabled}
            onClick={() => onChange(defaultValue)}
            className={cn(
              'inline-flex size-5 cursor-pointer items-center justify-center rounded-blue-design-sm border-0 bg-transparent text-mute hover:bg-fg/5 active:bg-fg/10',
              !changed && 'invisible',
            )}
          >
            <RotateCcw className="size-3" aria-hidden />
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="range"
          tabIndex={-1}
          aria-hidden
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.currentTarget.value))}
          className="min-w-0 flex-1 cursor-pointer accent-acc"
        />
        <span className="flex w-24 shrink-0 items-center gap-1 rounded-blue-design-sm border border-field bg-bg px-2 focus-within:border-acc">
          <input
            ref={inputRef}
            id={id}
            type="number"
            aria-label={unit ? `${label} (${unit})` : label}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={draft ?? String(value)}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
              const next = event.currentTarget.valueAsNumber;
              if (Number.isFinite(next)) onChange(next);
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
              const next = arrowValue(
                value,
                event.key === 'ArrowUp' ? 1 : -1,
                { shift: event.shiftKey, alt: event.altKey },
                { min, max, step },
              );
              if (next === null) return;
              event.preventDefault();
              setDraft(null);
              onChange(next);
            }}
            className="w-full min-w-0 border-0 bg-transparent py-1 text-right text-sm tabular-nums outline-none"
          />
          {unit && (
            <em aria-hidden className="text-xs not-italic text-mute">
              {unit}
            </em>
          )}
        </span>
      </div>
    </div>
  );
}
