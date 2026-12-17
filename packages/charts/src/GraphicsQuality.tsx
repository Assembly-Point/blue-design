/**
 * GraphicsQuality.tsx: the settings panel where a user chooses how heavy 3D and canvas graphics are.
 *
 * Context: the graphics quality control of @apds/charts. An app mounts it wherever people should
 * choose how heavy the 3D or canvas drawing is. Auto picks a tier for the device; the user can
 * override any single value.
 * What it implements: GraphicsQuality shows a preset selector (auto, low, medium, high) and one
 * segmented control per setting (resolution, frame cap, edges, shadows, effects). Each override
 * can be "auto" again, and a reset button restores the defaults. It reads and writes the GfxPrefs
 * model from quality.ts and shows the resolved tier with the reason it was chosen.
 * Gotcha: the reset control is hidden while the prefs are already at their defaults (isDefaultPrefs).
 */
import { RotateCcw } from 'lucide-react';
import { useId, useMemo } from 'react';
import { readProbeInput } from './deviceProbe';
import {
  DEFAULT_PREFS,
  FPS_CAPS,
  type GfxPrefs,
  type GfxSettings,
  isDefaultPrefs,
  type Preset,
  probeTier,
  RESOLUTIONS,
  resolveQuality,
  type Tier,
} from './quality';

function Segmented<T extends string | number | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span id={id} className="text-sm text-[var(--ap-text)]">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="inline-flex rounded-[var(--ap-radius-sm)] border border-[var(--ap-border)] p-0.5"
      >
        {options.map((o) => {
          const on = o.value === value;
          return (
            // biome-ignore lint/a11y/useSemanticElements: styled segmented radio
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className="apc-focus rounded-[6px] px-2 py-1 text-xs"
              style={{
                background: on ? 'var(--ap-accent-solid)' : 'transparent',
                color: on ? 'var(--ap-accent-text)' : 'var(--ap-text)',
              }}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const autoOpt = <T extends string | number | boolean>(auto: string) =>
  ({
    value: 'auto' as const,
    label: auto,
  }) as { value: 'auto' | T; label: string };

/**
 * Graphics quality block: a preset (auto, low, medium, high) plus per-key overrides.
 * The status line shows what auto resolved to and why.
 */
export function GraphicsQuality({
  prefs,
  onChange,
  probed: probedOverride,
  variant = 'full',
}: {
  prefs: GfxPrefs;
  onChange: (p: GfxPrefs) => void;
  /** Optional: when omitted, the tier is probed from this device's signals. */
  probed?: { tier: Tier; reason: string };
  variant?: 'full' | 'simple';
}) {
  const deviceProbe = useMemo(() => probeTier(readProbeInput()), []);
  const probed = probedOverride ?? deviceProbe;
  const r = resolveQuality(prefs, probed);
  const set = <K extends keyof GfxSettings>(k: K, v: 'auto' | GfxSettings[K]) =>
    onChange({ ...prefs, overrides: { ...prefs.overrides, [k]: v } });
  const toggles: Array<{ key: 'antialias' | 'shadows' | 'effects'; label: string }> = [
    { key: 'antialias', label: 'Smooth edges' },
    { key: 'shadows', label: 'Shadows' },
    { key: 'effects', label: 'Effects' },
  ];
  return (
    <section
      aria-label="Graphics quality"
      className="flex flex-col gap-3 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3"
    >
      <Segmented<Preset>
        label="Quality"
        value={prefs.preset}
        options={[
          { value: 'auto', label: `Auto (${probed.tier})` },
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High' },
        ]}
        onChange={(preset) => onChange({ ...prefs, preset })}
      />
      <p role="status" className="m-0 text-xs text-[var(--ap-text-muted)]">
        {r.reason}, {r.settings.antialias ? 'smooth edges' : 'no smoothing'},{' '}
        {r.settings.shadows ? 'shadows on' : 'shadows off'}
        {r.overridden.length > 0 && `, ${r.overridden.length} custom`}
      </p>
      {variant === 'full' && (
        <>
          <Segmented<'auto' | number>
            label="Resolution"
            value={prefs.overrides.resolution}
            options={[
              autoOpt<number>('Auto'),
              ...RESOLUTIONS.map((v) => ({ value: v, label: `${v}x` })),
            ]}
            onChange={(v) => set('resolution', v)}
          />
          <Segmented<'auto' | number>
            label="Frame cap"
            value={prefs.overrides.fpsCap}
            options={[
              autoOpt<number>('Auto'),
              ...FPS_CAPS.map((v) => ({ value: v, label: v === 0 ? 'None' : String(v) })),
            ]}
            onChange={(v) => set('fpsCap', v)}
          />
          {toggles.map((t) => (
            <Segmented<'auto' | boolean>
              key={t.key}
              label={t.label}
              value={prefs.overrides[t.key]}
              options={[
                autoOpt<boolean>('Auto'),
                { value: true, label: 'On' },
                { value: false, label: 'Off' },
              ]}
              onChange={(v) => set(t.key, v)}
            />
          ))}
        </>
      )}
      <button
        type="button"
        disabled={isDefaultPrefs(prefs)}
        onClick={() => onChange(DEFAULT_PREFS)}
        className="apc-focus inline-flex items-center gap-1.5 self-start rounded px-2 py-1 text-xs text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40"
      >
        <RotateCcw size={12} aria-hidden="true" />
        Reset
      </button>
    </section>
  );
}
