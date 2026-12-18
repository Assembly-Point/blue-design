/**
 * GraphicsQuality.tsx: the settings panel where a user chooses how heavy 3D and canvas graphics are.
 *
 * Context: the graphics quality control of @blue-design/charts. An app mounts it wherever people should
 * choose how heavy the 3D or canvas drawing is. Auto picks a tier for the device; the user can
 * override any single value.
 * What it implements: GraphicsQuality shows a preset selector (auto, low, medium, high) and one
 * segmented control per setting (resolution, frame cap, edges, shadows, effects). Each override
 * can be "auto" again, and a reset button restores the defaults. It reads and writes the GfxPrefs
 * model from quality.ts and shows the resolved tier with the reason it was chosen.
 * Gotcha: the reset control is hidden while the prefs are already at their defaults (isDefaultPrefs).
 */
import { Circle, CircleDot, RotateCcw } from 'lucide-react';
import { useId } from 'react';
import { type ChartsMsgKey, useT } from './catalog';
import {
  DEFAULT_PREFS,
  FPS_CAPS,
  type GfxPrefs,
  type GfxSettings,
  isDefaultPrefs,
  type Preset,
  type Probe,
  RESOLUTIONS,
  resolveQuality,
  type Tier,
} from './quality';

const TIER_KEY: Record<Tier, ChartsMsgKey> = {
  low: 'Charts.Graphics.Preset.Low.Label',
  medium: 'Charts.Graphics.Preset.Medium.Label',
  high: 'Charts.Graphics.Preset.High.Label',
};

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
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className="apc-focus inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs"
              style={{
                background: on ? 'var(--ap-accent-solid)' : 'transparent',
                color: on ? 'var(--ap-accent-text)' : 'var(--ap-text)',
              }}
            >
              {on ? <CircleDot size={12} aria-hidden /> : <Circle size={12} aria-hidden />}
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
  probed,
  variant = 'full',
}: {
  prefs: GfxPrefs;
  onChange: (p: GfxPrefs) => void;
  probed: Probe;
  variant?: 'full' | 'simple';
}) {
  const t = useT();
  const r = resolveQuality(prefs, probed);
  const set = <K extends keyof GfxSettings>(k: K, v: 'auto' | GfxSettings[K]) =>
    onChange({ ...prefs, overrides: { ...prefs.overrides, [k]: v } });
  const auto = t('Charts.Graphics.Auto.Label');
  const toggles: Array<{ key: 'antialias' | 'shadows' | 'effects'; label: string }> = [
    { key: 'antialias', label: t('Charts.Graphics.Edges.Label') },
    { key: 'shadows', label: t('Charts.Graphics.Shadows.Label') },
    { key: 'effects', label: t('Charts.Graphics.Effects.Label') },
  ];
  const tierName = t(TIER_KEY[probed.tier]);
  return (
    <section
      aria-label={t('Charts.Graphics.Panel.Label')}
      className="flex flex-col gap-3 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3"
    >
      <Segmented<Preset>
        label={t('Charts.Graphics.Quality.Label')}
        value={prefs.preset}
        options={[
          { value: 'auto', label: t('Charts.Graphics.Preset.Auto.Label', { tier: tierName }) },
          { value: 'low', label: t('Charts.Graphics.Preset.Low.Label') },
          { value: 'medium', label: t('Charts.Graphics.Preset.Medium.Label') },
          { value: 'high', label: t('Charts.Graphics.Preset.High.Label') },
        ]}
        onChange={(preset) => onChange({ ...prefs, preset })}
      />
      <p role="status" className="m-0 text-xs text-[var(--ap-text-muted)]">
        {t('Charts.Graphics.Status.Line', {
          reason: r.reasonKey ? t(r.reasonKey) : r.reason,
          edges: r.settings.antialias
            ? t('Charts.Graphics.Edges.Smooth')
            : t('Charts.Graphics.Edges.Raw'),
          shadows: r.settings.shadows
            ? t('Charts.Graphics.Shadows.On')
            : t('Charts.Graphics.Shadows.Off'),
          count: r.overridden.length,
        })}
      </p>
      {variant === 'full' && (
        <>
          <Segmented<'auto' | number>
            label={t('Charts.Graphics.Resolution.Label')}
            value={prefs.overrides.resolution}
            options={[
              autoOpt<number>(auto),
              ...RESOLUTIONS.map((v) => ({ value: v, label: `${v}x` })),
            ]}
            onChange={(v) => set('resolution', v)}
          />
          <Segmented<'auto' | number>
            label={t('Charts.Graphics.FrameCap.Label')}
            value={prefs.overrides.fpsCap}
            options={[
              autoOpt<number>(auto),
              ...FPS_CAPS.map((v) => ({
                value: v,
                label: v === 0 ? t('Charts.Graphics.FrameCap.None') : String(v),
              })),
            ]}
            onChange={(v) => set('fpsCap', v)}
          />
          {toggles.map((tg) => (
            <Segmented<'auto' | boolean>
              key={tg.key}
              label={tg.label}
              value={prefs.overrides[tg.key]}
              options={[
                autoOpt<boolean>(auto),
                { value: true, label: t('Charts.Graphics.On.Label') },
                { value: false, label: t('Charts.Graphics.Off.Label') },
              ]}
              onChange={(v) => set(tg.key, v)}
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
        {t('Charts.Graphics.Reset.Action')}
      </button>
    </section>
  );
}
