/**
 * ColorPicker.tsx: a colour swatch that opens a small popover to pick any colour.
 *
 * Where it lives: packages/ui, used by every app that lets the user edit a colour (Folding's
 * pane colours are the reference, ported from its colorpicker-popover). The popover is plain
 * markup under the swatch, not a portal.
 *
 * What it gives you: a saturation and brightness area (pointer drag and arrow keys), the
 * shared Slider for the hue, a hex field that accepts 3 or 6 digits, and a row of suggested
 * colours. The colour is controlled: pass value and onChange.
 *
 * Worth knowing: Escape closes the popover and stops there, so a Dialog around the picker
 * stays open. A press outside the popover closes it too.
 */
import { Palette, Pipette } from 'lucide-react';
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';
import { type Hsv, hexToHsv, hsvToHex, normaliseHex, PALETTE_SUGGESTIONS } from './colorMaths';
import { loadRecentColours, recordRecentColour, saveRecentColours } from './colorRecents';
import { eyeDropperAvailable, pickScreenColour } from './eyeDropper';
import { Input } from './Input';
import { Slider } from './Slider';

export interface ColorPickerProps {
  /** The colour as "#rrggbb" (or "#rgb"). */
  value: string;
  onChange: (hex: string) => void;
  /** Names the control for screen readers, for example "Couleur du texte". */
  label: string;
  /** Colours offered under the picker. Defaults to the palette of neutrals and hues. */
  suggestions?: string[];
  disabled?: boolean;
  className?: string;
  /** Keeps this picker's recent colours in storage under this id. Without it, recents last for the session. */
  id?: string;
}

const KEY_STEP = 0.02;
const KEY_STEP_LARGE = 0.1;

/** A colour swatch that opens a popover with an area, a hue slider, a hex field and suggestions. */
export function ColorPicker({
  value,
  onChange,
  label,
  suggestions = PALETTE_SUGGESTIONS,
  disabled,
  className,
  id: recentsId,
}: ColorPickerProps) {
  const t = useUiT();
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [draft, setDraft] = useState(value);
  const [hexError, setHexError] = useState(false);
  const [recents, setRecents] = useState<string[]>(() =>
    recentsId ? loadRecentColours(recentsId) : [],
  );
  // The colour the user is working on, and whether this opening changed it (only then is it recent).
  const lastHex = useRef(value);
  const picked = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Follow the value from outside (a reset, another control), unless the popover is editing it.
  useEffect(() => {
    if (open) return;
    setHsv(hexToHsv(value));
    setDraft(value);
    lastHex.current = value;
  }, [value, open]);

  // Closing (Escape, the close path, a press outside) keeps the colour the user settled on.
  const settle = useCallback(() => {
    if (!picked.current) return;
    picked.current = false;
    const hex = lastHex.current;
    setRecents((list) => {
      const next = recordRecentColour(list, hex);
      if (recentsId) saveRecentColours(recentsId, next);
      return next;
    });
  }, [recentsId]);

  const dismiss = useCallback(() => {
    setOpen(false);
    settle();
  }, [settle]);

  // A press outside the picker closes it. Captured so it runs before the page's own handlers.
  useEffect(() => {
    if (!open) return;
    const away = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) dismiss();
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [open, dismiss]);

  const close = () => {
    dismiss();
    trigger.current?.focus();
  };

  const commit = (next: Hsv) => {
    setHsv(next);
    const hex = hsvToHex(next);
    setDraft(hex);
    setHexError(false);
    picked.current = true;
    lastHex.current = hex;
    onChange(hex);
  };

  const pickFromScreen = async () => {
    const hex = await pickScreenColour();
    if (hex) commit(hexToHsv(hex));
  };

  const pickFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const s = clamp01((event.clientX - box.left) / box.width);
    const v = 1 - clamp01((event.clientY - box.top) / box.height);
    commit({ h: hsv.h, s, v });
  };

  const onAreaKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    let { s, v } = hsv;
    if (event.key === 'ArrowLeft') s = clamp01(s - step);
    else if (event.key === 'ArrowRight') s = clamp01(s + step);
    else if (event.key === 'ArrowUp') v = clamp01(v + step);
    else if (event.key === 'ArrowDown') v = clamp01(v - step);
    else return;
    event.preventDefault();
    commit({ h: hsv.h, s, v });
  };

  const onPanelKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return;
    // Stop here so Escape closes the picker and not the dialog it sits in.
    event.stopPropagation();
    event.preventDefault();
    close();
  };

  const onHexChange = (text: string) => {
    setDraft(text);
    const hex = normaliseHex(text);
    if (!hex) return;
    setHsv(hexToHsv(hex));
    setHexError(false);
    picked.current = true;
    lastHex.current = hex;
    onChange(hex);
  };

  const onHexBlur = () => {
    const hex = normaliseHex(draft);
    if (hex) {
      setDraft(hex);
      setHexError(false);
    } else {
      setDraft(value);
      setHexError(true);
    }
  };

  const hue = Math.round(hsv.h);
  const current = hsvToHex(hsv);
  const canPickFromScreen = eyeDropperAvailable();

  return (
    <div ref={root} className={cn('relative inline-block', className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-label={`${label} ${value}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? dismiss() : setOpen(true))}
        className="inline-flex size-9 items-center justify-center rounded-blue-design-sm border border-line bg-bg transition-colors hover:border-mute focus-visible:border-acc disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          aria-hidden
          className="size-5 rounded-full border border-line"
          style={{ background: value }}
        />
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          onKeyDown={onPanelKey}
          className="blue-design-glass-surface absolute left-0 z-40 mt-1 flex w-64 flex-col gap-3 rounded-blue-design p-3"
        >
          <div
            ref={area}
            role="slider"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(hsv.s * 100)}
            aria-label={t('Ui.ColorPicker.Saturation.Label')}
            aria-valuetext={`${Math.round(hsv.s * 100)} %, ${Math.round(hsv.v * 100)} %`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.focus();
              pickFromPointer(event);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) pickFromPointer(event);
            }}
            onKeyDown={onAreaKey}
            className="relative h-36 w-full cursor-crosshair touch-none rounded-blue-design-sm border border-line"
            style={{
              background: `linear-gradient(to top, var(--ap-black), transparent), linear-gradient(to right, var(--ap-white), hsl(${hue}, 100%, 50%))`,
            }}
          >
            <span
              aria-hidden
              className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
              style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
            />
          </div>
          <Slider
            icon={<Palette className="size-4" />}
            label={t('Ui.ColorPicker.Hue.Label')}
            value={hue}
            min={0}
            max={360}
            onChange={(h) => commit({ ...hsv, h })}
            format={(v) => `${v} °`}
          />
          <div className="flex items-end gap-2">
            <span
              aria-hidden
              className="mb-1 size-8 shrink-0 rounded-blue-design-sm border border-line"
              style={{ background: current }}
            />
            <Input
              label={t('Ui.ColorPicker.Hex.Label')}
              value={draft}
              maxLength={7}
              spellCheck={false}
              error={hexError ? t('Ui.ColorPicker.Hex.Error') : undefined}
              onChange={(e) => onHexChange(e.currentTarget.value)}
              onBlur={onHexBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              className="min-w-0 flex-1"
            />
            {canPickFromScreen && (
              <button
                type="button"
                title={t('Ui.ColorPicker.Eyedropper.Label')}
                aria-label={t('Ui.ColorPicker.Eyedropper.Label')}
                onClick={() => void pickFromScreen()}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-blue-design-sm border border-line bg-bg transition-colors hover:border-mute focus-visible:border-acc"
              >
                <Pipette className="size-4" aria-hidden />
              </button>
            )}
          </div>
          <fieldset className="flex flex-col gap-1.5 border-0 p-0">
            <legend className="text-sm font-medium text-fg">
              {t('Ui.ColorPicker.Palette.Label')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set(suggestions)].map((hex) => (
                <ColourSwatch
                  key={hex}
                  hex={hex}
                  selected={hex === current}
                  label={t('Ui.ColorPicker.Swatch.Label', { hex })}
                  onPick={() => commit(hexToHsv(hex))}
                />
              ))}
            </div>
          </fieldset>
          {recents.length > 0 && (
            <fieldset className="flex flex-col gap-1.5 border-0 p-0">
              <legend className="text-sm font-medium text-fg">
                {t('Ui.ColorPicker.Recent.Label')}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {recents.map((hex) => (
                  <ColourSwatch
                    key={hex}
                    hex={hex}
                    selected={hex === current}
                    label={t('Ui.ColorPicker.Swatch.Label', { hex })}
                    onPick={() => commit(hexToHsv(hex))}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}
    </div>
  );
}

function ColourSwatch({
  hex,
  selected,
  label,
  onPick,
}: {
  hex: string;
  selected: boolean;
  label: string;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={hex}
      onClick={onPick}
      className={cn(
        'size-6 rounded-blue-design-sm border transition-colors hover:border-mute focus-visible:border-acc',
        selected ? 'border-acc' : 'border-line',
      )}
      style={{ background: hex }}
    />
  );
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}
