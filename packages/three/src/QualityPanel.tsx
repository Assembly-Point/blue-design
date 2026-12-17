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
 * Worth knowing: the labels are French when the page lang starts with "fr" and English otherwise
 * (the copy() helper). Keep new labels in both languages, the same way as the rest of APDS.
 */
import { type ReactNode, useState } from 'react';
import { useQuality } from './hooks';
import type { AaMode, QualityTier } from './quality';
import { type Auto, type QualityPrefs, RESOLUTIONS, type Toggle } from './qualityPrefs';
import { setQualityPrefs, undoAutoDowngrade, useQualityState } from './qualityStore';

function copy() {
  const fr = typeof document !== 'undefined' && document.documentElement.lang.startsWith('fr');
  return fr
    ? {
        title: 'Qualité',
        auto: 'Auto',
        on: 'Oui',
        off: 'Non',
        preset: 'Niveau',
        shadows: 'Ombres',
        ao: 'Occlusion ambiante',
        aa: 'Anticrénelage',
        bloom: 'Halo lumineux',
        res: 'Résolution',
        reset: 'Réinitialiser',
        lowered: 'Qualité réduite à',
        undo: 'Annuler',
        none: 'Aucun',
        tiers: { low: 'Bas', medium: 'Moyen', high: 'Élevé', ultra: 'Ultra' },
      }
    : {
        title: 'Quality',
        auto: 'Auto',
        on: 'On',
        off: 'Off',
        preset: 'Preset',
        shadows: 'Shadows',
        ao: 'Ambient occlusion',
        aa: 'Antialiasing',
        bloom: 'Bloom',
        res: 'Resolution',
        reset: 'Reset',
        lowered: 'Quality lowered to',
        undo: 'Undo',
        none: 'None',
        tiers: { low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' },
      };
}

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
  const T = copy();
  const [open, setOpen] = useState(defaultOpen);
  const { prefs } = useQualityState();
  const q = useQuality('auto');
  const set = (p: Partial<QualityPrefs>) => setQualityPrefs(p);
  const toggles: { v: Toggle; text: string }[] = [
    { v: 'auto', text: T.auto },
    { v: 'on', text: T.on },
    { v: 'off', text: T.off },
  ];
  const aaOptions: { v: Auto<AaMode>; text: string }[] = [
    { v: 'auto', text: T.auto },
    { v: 'none', text: T.none },
    { v: 'msaa', text: 'MSAA' },
    { v: 'smaa', text: 'SMAA' },
  ];
  const tierOptions: { v: Auto<QualityTier>; text: string }[] = [
    { v: 'auto', text: `${T.auto} · ${T.tiers[q.tier]}` },
    ...(['low', 'medium', 'high', 'ultra'] as const).map((t) => ({ v: t, text: T.tiers[t] })),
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
        {T.title} · {T.tiers[q.tier]}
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
            label={T.preset}
            value={prefs.preset}
            options={tierOptions}
            onChange={(preset) => set({ preset })}
          />
          <Seg
            label={T.shadows}
            value={prefs.shadows}
            options={toggles}
            onChange={(shadows) => set({ shadows })}
          />
          <Seg label={T.ao} value={prefs.ao} options={toggles} onChange={(ao) => set({ ao })} />
          <Seg label={T.aa} value={prefs.aa} options={aaOptions} onChange={(aa) => set({ aa })} />
          <Seg
            label={T.bloom}
            value={prefs.bloom}
            options={toggles}
            onChange={(bloom) => set({ bloom })}
          />
          <Seg
            label={T.res}
            value={prefs.resolution}
            options={RESOLUTIONS.map((r) => ({ v: r, text: r === 0 ? T.auto : `${r}x` }))}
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
            {T.reset}
          </button>
        </div>
      )}
    </div>
  );
}

/** Shown after the fps advisor lowered the tier on its own. */
export function QualityToast(): ReactNode {
  const T = copy();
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
      <span>
        {T.lowered} {T.tiers[autoTier]}
      </span>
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
        {T.undo}
      </button>
    </div>
  );
}
