/**
 * Combobox.tsx: a text field that filters a list as you type and picks one value.
 *
 * Where it lives: packages/ui, imported from @blue-design/ui. Use it instead of Select when the
 * list is long enough that people would rather type (countries, files, people, commands).
 *
 * What it gives you: <Combobox label="Country" options={[{ value: 'ca', label: 'Canada' }]}
 * value={v} onChange={setV} emptyText="No match" />. Controlled (value) or not (defaultValue);
 * onChange gets the picked value, or null when the field is cleared. Options may carry a
 * description (second line) and disabled. filter replaces the default match (case and accent
 * insensitive "contains").
 *
 * Worth knowing: it follows the WAI-ARIA combobox pattern with a listbox popup. Focus stays in the
 * input and aria-activedescendant points at the highlighted option, so screen readers announce it
 * while typing keeps working. Down/Up move (and open), Home/End jump while the list is open, Enter
 * picks, Escape closes and on a second press restores the picked label, Tab leaves without
 * picking. Leaving the field puts back the label of the current value, so the text never shows a
 * half-typed value that was not chosen. The list is fixed-positioned from the input's rectangle
 * (placeFloating) and shown in the top layer (useTopLayer), so no panel clips or shifts it.
 */
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from './cn';
import { CONTROL_SHADOW, FIELD_BORDER } from './controlEdge';
import { edgeIndex, stepIndex } from './menuKeys';
import { type FloatingPosition, placeFloating } from './placement';
import { useLayer } from './useLayer';
import { useTopLayer } from './useTopLayer';

/** One choice in a Combobox. */
export interface ComboboxOption {
  value: string;
  label: string;
  /** A muted second line under the label. */
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label: string;
  hideLabel?: boolean;
  options: readonly ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  /** Shown in the list when nothing matches. Without it the list just closes. */
  emptyText?: string;
  error?: string;
  disabled?: boolean;
  icon?: ReactNode;
  /** Replaces the default case- and accent-insensitive "contains" match. */
  filter?: (option: ComboboxOption, query: string) => boolean;
  id?: string;
  name?: string;
  className?: string;
}

/** Lower-case and strip accents, so "e" finds "Émile" and "Montréal". */
export function foldText(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Default Combobox match: the folded label contains the folded query. */
export function matchesQuery(option: ComboboxOption, query: string): boolean {
  return foldText(option.label).includes(foldText(query.trim()));
}

export function Combobox({
  label,
  hideLabel = false,
  options,
  value: valueProp,
  defaultValue = null,
  onChange,
  placeholder,
  emptyText,
  error,
  disabled = false,
  icon,
  filter = matchesQuery,
  id,
  name,
  className,
}: ComboboxProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const listId = `${inputId}-list`;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp === undefined ? inner : valueProp;
  const selected = options.find((o) => o.value === value) ?? null;

  const [query, setQuery] = useState(selected?.label ?? '');
  // typing: the text is a filter the person is writing, not the label of the value.
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<FloatingPosition | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Show the full list when the text is just the current label (opening on a picked value).
  const shown = useMemo(
    () => (typing && query.trim() !== '' ? options.filter((o) => filter(o, query)) : options),
    [options, filter, query, typing],
  );

  // A value changed from outside (controlled) shows its label unless the person is typing.
  useEffect(() => {
    if (!typing) setQuery(selected?.label ?? '');
  }, [selected, typing]);

  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
  }, []);

  const pick = (o: ComboboxOption) => {
    if (o.disabled) return;
    if (valueProp === undefined) setInner(o.value);
    onChange?.(o.value);
    setQuery(o.label);
    setTyping(false);
    close();
  };

  const revert = () => {
    setQuery(selected?.label ?? '');
    setTyping(false);
  };

  const openAt = (index: number) => {
    setOpen(true);
    setActive(index);
  };

  // The first Escape belongs to the list, not to the Dialog or Popover the field sits in.
  useLayer({ open, parts: [box, list], onEscape: close });

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        const step = e.key === 'ArrowDown' ? 1 : -1;
        if (!open) {
          const at = shown.findIndex((o) => o.value === value);
          openAt(at >= 0 ? at : edgeIndex(shown, step === 1 ? 'first' : 'last'));
          return;
        }
        setActive((cur) => stepIndex(shown, cur, step));
        return;
      }
      case 'Home':
      case 'End':
        // Closed, Home/End move the caret as in any text field.
        if (!open) return;
        e.preventDefault();
        setActive(edgeIndex(shown, e.key === 'Home' ? 'first' : 'last'));
        return;
      case 'Enter': {
        const o = open ? shown[active] : undefined;
        if (!o) return;
        e.preventDefault();
        pick(o);
        return;
      }
      case 'Escape':
        // While the list is open its layer takes Escape first (useLayer below).
        if (typing) {
          e.preventDefault();
          e.stopPropagation();
          revert();
        }
        return;
      case 'Tab':
        close();
        return;
    }
  };

  const onInput = (text: string) => {
    setQuery(text);
    setTyping(true);
    if (text === '' && value !== null) {
      // Emptying the field clears the value: that is the only way to un-pick without a button.
      if (valueProp === undefined) setInner(null);
      onChange?.(null);
    }
    const next = text.trim() === '' ? options : options.filter((o) => filter(o, text));
    openAt(edgeIndex(next, 'first'));
  };

  const onBlur = () => {
    close();
    revert();
  };

  useTopLayer(list, open);

  // Place the list under (or over) the input; re-place on scroll and resize while open.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the list height changes with the number of matches, so re-place then
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const place = () => {
      const a = box.current?.getBoundingClientRect();
      const l = list.current;
      if (!a || !l) return;
      const p = placeFloating(
        a,
        { width: window.innerWidth, height: window.innerHeight },
        { width: a.width, height: l.offsetHeight },
        'bottom',
      );
      setPos(p);
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, shown.length]);

  // Keep the highlighted option in view as the keyboard moves past the list's edge.
  useEffect(() => {
    if (active < 0) return;
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const showList = open && (shown.length > 0 || emptyText !== undefined);
  const optionId = (i: number) => `${inputId}-opt-${i}`;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div
        ref={box}
        className={cn(
          'blue-design-field relative flex items-center gap-2 rounded-blue-design-sm bg-bg px-2.5 transition-colors focus-within:border-acc focus-within:bg-acc/5',
          FIELD_BORDER,
          CONTROL_SHADOW,
          error ? 'border-bad' : 'border-field',
          !error && !disabled && 'hover:border-mute',
          disabled && 'opacity-(--ap-disabled-opacity)',
        )}
      >
        {icon && <span className="text-mute">{icon}</span>}
        <input
          id={inputId}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-err` : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={query}
          onChange={(e) => onInput(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          onClick={() => {
            if (!open) openAt(shown.findIndex((o) => o.value === value));
          }}
          className="blue-design-bare min-w-0 flex-1 border-0 bg-transparent py-1.5 text-sm text-fg outline-none placeholder:text-mute disabled:cursor-not-allowed"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none size-4 shrink-0 text-mute"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </div>
      {/* Always in the DOM so aria-controls resolves; hidden while closed. */}
      <div
        ref={list}
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!showList}
        style={
          pos
            ? { position: 'fixed', left: pos.left, top: pos.top, width: box.current?.offsetWidth }
            : { position: 'fixed', visibility: 'hidden' }
        }
        // A press inside the list must not blur the input first, or the list closes before the click.
        onMouseDown={(e) => e.preventDefault()}
        className="z-50 max-h-64 overflow-y-auto rounded-blue-design-sm border border-line bg-bg p-1 text-fg shadow-lg"
      >
        {shown.map((o, i) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents: keys stay on the input (aria-activedescendant), which picks with Enter
          <div
            key={o.value}
            id={optionId(i)}
            role="option"
            data-index={i}
            aria-selected={o.value === value}
            aria-disabled={o.disabled || undefined}
            onClick={() => pick(o)}
            onMouseMove={() => {
              if (!o.disabled && active !== i) setActive(i);
            }}
            className={cn(
              'flex cursor-pointer flex-col rounded-blue-design-sm px-2 py-1.5 text-sm max-md:min-h-11 max-md:justify-center pointer-coarse:min-h-11 pointer-coarse:justify-center',
              i === active && 'bg-acc/10',
              !o.disabled && 'active:bg-acc/20',
              o.value === value && 'font-medium text-acc',
              o.disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <span>{o.label}</span>
            {o.description && <span className="text-xs text-mute">{o.description}</span>}
          </div>
        ))}
        {shown.length === 0 && emptyText !== undefined && (
          <div className="px-2 py-1.5 text-sm text-mute">{emptyText}</div>
        )}
      </div>
      {error && (
        <span id={`${inputId}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
}
