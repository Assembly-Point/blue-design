/**
 * QualityPanel.tsx: the graphics settings panel (quality tier, anti-aliasing, resolution, toggles).
 *
 * Where it lives: packages/three. It is the visible end of the quality system: quality.ts defines
 * the tiers, qualityPrefs.ts stores the person's choices and qualityStore.ts shares them.
 *
 * What it gives you: QualityPanel is a small form with an Auto option plus each tier, and the
 * extra switches. Changes are saved at once through setQualityPrefs, so every 3D view on the page
 * updates. QualityToast appears when the app lowered quality by itself, with an Undo button that
 * calls undoAutoDowngrade.
 *
 * Text: every label comes from catalog.ts (French and English, read with useT), so it follows the
 * page language. Keep new labels in the catalog, in both languages.
 */
import { Circle, CircleDot, Gauge, RotateCcw, Undo2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { TIER_KEY, useT } from './catalog';
import { useQuality } from './hooks';
import type { AaMode, QualityTier } from './quality';
import { type Auto, type QualityPrefs, RESOLUTIONS, type Toggle } from './qualityPrefs';
import { setQualityPrefs, undoAutoDowngrade, useQualityState } from './qualityStore';

const box: React.CSSProperties = {
  background: 'color-mix(in srgb, var(--ap-surface) 92%, transparent)',
  border: '1px solid var(--ap-border)',
  color: 'var(--ap-text)',
  borderRadius: 8,
  font: '12px/1.4 system-ui, sans-serif',
};

function Seg<V extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: { v: V; text: string }[];
  onChange: (v: V) => void;
}) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <span style={{ color: 'var(--ap-text-muted)' }}>{label}</span>
      <fieldset
        aria-label={label}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 4, border: 0, margin: 0, padding: 0 }}
      >
        {options.map((o) => {
          const sel = o.v === value;
          return (
            <button
              key={String(o.v)}
              type="button"
              aria-pressed={sel}
              onClick={() => onChange(o.v)}
              style={{
                minHeight: 28,
                padding: '2px 8px',
                borderRadius: 6,
                cursor: 'pointer',
                font: 'inherit',
                border: `1px solid ${sel ? 'var(--ap-accent)' : 'var(--ap-border)'}`,
                background: sel ? 'var(--ap-accent)' : 'transparent',
                color: sel ? 'var(--ap-bg)' : 'inherit',
              }}
            >
              {sel ? <CircleDot size={12} aria-hidden /> : <Circle size={12} aria-hidden />}{' '}
              {o.text}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}

/**
 * Quality controls: Auto plus a per-key override for every setting (the Hexalt graphics panel model),
 * persisted per device. The Preset row shows what Auto picked.
 */
export function QualityPanel({ defaultOpen = false }: { defaultOpen?: boolean }): ReactNode {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const { prefs } = useQualityState();
  const q = useQuality('auto');
  const set = (p: Partial<QualityPrefs>) => setQualityPrefs(p);
  const auto = t('Three.Quality.Option.Auto.Label');
  const toggles: { v: Toggle; text: string }[] = [
    { v: 'auto', text: auto },
    { v: 'on', text: t('Three.Quality.Option.On.Label') },
    { v: 'off', text: t('Three.Quality.Option.Off.Label') },
  ];
  const aaOptions: { v: Auto<AaMode>; text: string }[] = [
    { v: 'auto', text: auto },
    { v: 'none', text: t('Three.Quality.Option.None.Label') },
    { v: 'msaa', text: 'MSAA' },
    { v: 'smaa', text: 'SMAA' },
  ];
  const tierOptions: { v: Auto<QualityTier>; text: string }[] = [
    { v: 'auto', text: t('Three.Quality.Tier.Auto.Label', { tier: t(TIER_KEY[q.tier]) }) },
    ...(['low', 'medium', 'high', 'ultra'] as const).map((tier) => ({
      v: tier,
      text: t(TIER_KEY[tier]),
    })),
  ];
  return (
    <div
      style={{ position: 'absolute', top: 8, right: 8, zIndex: 3, maxWidth: 'calc(100% - 16px)' }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{
          ...box,
          padding: '4px 10px',
          minHeight: 32,
          cursor: 'pointer',
          display: 'block',
          marginLeft: 'auto',
        }}
      >
        <Gauge size={14} aria-hidden style={{ marginRight: 6, verticalAlign: '-2px' }} />
        {t('Three.Quality.Panel.Summary.Label', { tier: t(TIER_KEY[q.tier]) })}
      </button>
      {open && (
        <div
          style={{
            ...box,
            marginTop: 6,
            padding: 10,
            display: 'grid',
            gap: 8,
            width: 260,
            maxWidth: '100%',
            maxHeight: 300,
            overflow: 'auto',
          }}
        >
          <Seg
            label={t('Three.Quality.Preset.Label')}
            value={prefs.preset}
            options={tierOptions}
            onChange={(preset) => set({ preset })}
          />
          <Seg
            label={t('Three.Quality.Shadows.Label')}
            value={prefs.shadows}
            options={toggles}
            onChange={(shadows) => set({ shadows })}
          />
          <Seg
            label={t('Three.Quality.Ao.Label')}
            value={prefs.ao}
            options={toggles}
            onChange={(ao) => set({ ao })}
          />
          <Seg
            label={t('Three.Quality.Aa.Label')}
            value={prefs.aa}
            options={aaOptions}
            onChange={(aa) => set({ aa })}
          />
          <Seg
            label={t('Three.Quality.Bloom.Label')}
            value={prefs.bloom}
            options={toggles}
            onChange={(bloom) => set({ bloom })}
          />
          <Seg
            label={t('Three.Quality.Resolution.Label')}
            value={prefs.resolution}
            options={RESOLUTIONS.map((r) => ({ v: r, text: r === 0 ? auto : `${r}x` }))}
            onChange={(resolution) => set({ resolution })}
          />
          <button
            type="button"
            onClick={() =>
              set({
                preset: 'auto',
                shadows: 'auto',
                ao: 'auto',
                aa: 'auto',
                bloom: 'auto',
                resolution: 0,
              })
            }
            style={{ ...box, padding: '4px 8px', minHeight: 28, cursor: 'pointer' }}
          >
            <RotateCcw size={14} aria-hidden />
            {t('Three.Quality.Reset.Action')}
          </button>
        </div>
      )}
    </div>
  );
}

/** Shown after the fps advisor lowered the tier on its own. */
export function QualityToast(): ReactNode {
  const t = useT();
  const { autoTier } = useQualityState();
  if (!autoTier) return null;
  return (
    <div
      role="status"
      style={{
        ...box,
        position: 'absolute',
        left: 8,
        bottom: 8,
        zIndex: 3,
        padding: '6px 10px',
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        maxWidth: 'calc(100% - 16px)',
      }}
    >
      <span>{t('Three.Quality.Lowered.Status', { tier: t(TIER_KEY[autoTier]) })}</span>
      <button
        type="button"
        onClick={undoAutoDowngrade}
        style={{
          ...box,
          padding: '2px 8px',
          minHeight: 28,
          cursor: 'pointer',
          color: 'var(--ap-accent)',
        }}
      >
        <Undo2 size={14} aria-hidden />
        {t('Three.Quality.Undo.Action')}
      </button>
    </div>
  );
}
