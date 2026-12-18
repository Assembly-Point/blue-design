/**
 * backdrop.tsx: the user's choice of how the page looks behind a popup.
 *
 * Where it lives: packages/ui. Every Dialog reads it, per the Blue Design popup rule that the blur
 * and darkness behind a popup are user sliders, never hard-coded.
 *
 * What it gives you: useBackdrop, a zustand store with blur (0 to 24 px) and dim (0 to 90
 * percent), defaults 4 and 50. Its value is saved on this device (persist middleware), so
 * the choice survives reloads. backdropVars() turns the numbers into the two CSS variables
 * the dialog overlay uses. BackdropControls is the ready-made pair of sliders with a reset.
 *
 * Worth knowing: values are clamped and rounded on every write, so a bad input from the
 * settings page cannot break the overlay.
 */
import { localAdapter, registerKey } from '@blue-design/core/storage';
import { Droplets, Moon, RotateCcw } from 'lucide-react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Button } from './Button';
import { useUiT } from './catalog';

/** How the page looks behind a popup. Applies to every Dialog through two CSS variables. */
export const BACKDROP_DEFAULTS = { blur: 4, dim: 50 } as const;
export const BACKDROP_LIMITS = { blur: { min: 0, max: 24 }, dim: { min: 0, max: 90 } } as const;

export interface BackdropState {
  /** Background blur in pixels, 0 to 24. */
  blur: number;
  /** Background darkness in percent, 0 to 90. */
  dim: number;
  set: (patch: Partial<Pick<BackdropState, 'blur' | 'dim'>>) => void;
  reset: () => void;
}

const clamp = (n: number, min: number, max: number) =>
  Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : min;

/** Pure: the CSS variable values for a given setting. */
export function backdropVars(blur: number, dim: number): Record<string, string> {
  const b = clamp(blur, BACKDROP_LIMITS.blur.min, BACKDROP_LIMITS.blur.max);
  const d = clamp(dim, BACKDROP_LIMITS.dim.min, BACKDROP_LIMITS.dim.max);
  return { '--ap-backdrop-blur': `${b}px`, '--ap-backdrop-dim': String(d / 100) };
}

/**
 * Writes the vars. The person's own blur goes to --ap-backdrop-blur-user as well: economy mode
 * zeroes --ap-backdrop-blur, but an explicit choice wins ("user override wins"), so the popup
 * reads the -user var first. Left unset until the person has actually moved the slider.
 */
function apply(blur: number, dim: number, chosen: boolean) {
  if (typeof document === 'undefined') return;
  const st = document.documentElement.style;
  const vars = backdropVars(blur, dim);
  for (const [k, v] of Object.entries(vars)) st.setProperty(k, v);
  if (chosen) st.setProperty('--ap-backdrop-blur-user', vars['--ap-backdrop-blur'] ?? null);
  else st.removeProperty('--ap-backdrop-blur-user');
}

// zustand persist writes { state, version } under this name; the registry makes it exportable.
registerKey({
  key: 'apds.backdrop',
  version: 1,
  label: 'Popup backdrop blur and darkness',
  fallback: null,
  format: 'json',
});

export const useBackdrop = create<BackdropState>()(
  persist(
    (set) => ({
      ...BACKDROP_DEFAULTS,
      set: (patch) =>
        set((s) => {
          const blur = clamp(
            patch.blur ?? s.blur,
            BACKDROP_LIMITS.blur.min,
            BACKDROP_LIMITS.blur.max,
          );
          const dim = clamp(patch.dim ?? s.dim, BACKDROP_LIMITS.dim.min, BACKDROP_LIMITS.dim.max);
          apply(blur, dim, true);
          return { blur, dim };
        }),
      reset: () => {
        apply(BACKDROP_DEFAULTS.blur, BACKDROP_DEFAULTS.dim, false);
        set({ ...BACKDROP_DEFAULTS });
      },
    }),
    {
      name: 'apds.backdrop',
      version: 1,
      storage: createJSONStorage(() => ({
        getItem: (k) => localAdapter().getItem(k),
        setItem: (k, v) => void localAdapter().setItem(k, v),
        removeItem: (k) => localAdapter().removeItem(k),
      })),
      partialize: (s) => ({ blur: s.blur, dim: s.dim }),
      onRehydrateStorage: () => (s) => {
        if (s) apply(s.blur, s.dim, s.blur !== BACKDROP_DEFAULTS.blur);
      },
    },
  ),
);

function Slider({
  icon,
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="flex w-36 shrink-0 items-center gap-2 text-mute">
        <span className="shrink-0">{icon}</span>
        <span className="min-w-0 break-words">{label}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="blue-design-range min-w-0 flex-1"
        style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
      <output className="w-12 text-right tabular-nums">
        {value}
        {unit}
      </output>
    </label>
  );
}

/** Two sliders for the popup backdrop: blur and darkness. Changes show live behind the popup. */
export function BackdropControls() {
  const t = useUiT();
  const { blur, dim, set, reset } = useBackdrop();
  return (
    <fieldset className="m-0 mb-4 grid gap-3 border-0 p-0">
      <Slider
        icon={<Droplets className="size-4" aria-hidden />}
        label={t('Ui.Backdrop.Blur.Label')}
        value={blur}
        min={BACKDROP_LIMITS.blur.min}
        max={BACKDROP_LIMITS.blur.max}
        unit="px"
        onChange={(n) => set({ blur: n })}
      />
      <Slider
        icon={<Moon className="size-4" aria-hidden />}
        label={t('Ui.Backdrop.Darkness.Label')}
        value={dim}
        min={BACKDROP_LIMITS.dim.min}
        max={BACKDROP_LIMITS.dim.max}
        unit="%"
        onChange={(n) => set({ dim: n })}
      />
      <div>
        <Button icon={<RotateCcw className="size-4" />} onClick={reset}>
          {t('Ui.Backdrop.Reset.Action')}
        </Button>
      </div>
    </fieldset>
  );
}
