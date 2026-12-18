/**
 * DisplayLayerBar.tsx: the row of icon buttons that switches the 3D display layers on and off.
 *
 * Where it lives: packages/three. Scene.tsx draws it over the canvas when its displayLayers prop is on.
 *
 * What it gives you: <DisplayLayerBar layers onToggle available /> shows the seven switches, each
 * an icon button with a label for assistive tech and a tooltip, pressed when the layer is on.
 * available.ao and available.shadows say whether the quality tier can draw them; unavailable ones
 * are disabled with a tooltip, never hidden, so the person sees why.
 *
 * Worth knowing: the buttons change colour only, never size, as the design rules ask. The row wraps
 * on a phone instead of cropping.
 */
import { Boxes, CircleDashed, Image, Lightbulb, Network, ScanEye, SunDim } from 'lucide-react';
import type { ComponentType } from 'react';
import { type DisplayLayers, LAYER_KEYS, type LayerKey } from './displayLayers';
import { useLayerT } from './layerMessages';

const ICONS: Record<LayerKey, ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  textures: Image,
  xray: ScanEye,
  wireframe: Network,
  scene: Boxes,
  lights: Lightbulb,
  shadows: SunDim,
  ao: CircleDashed,
};

const LABEL_IDS = {
  textures: 'Layers.Textures.Label',
  xray: 'Layers.Xray.Label',
  wireframe: 'Layers.Wireframe.Label',
  scene: 'Layers.Scene.Label',
  lights: 'Layers.Lights.Label',
  shadows: 'Layers.Shadows.Label',
  ao: 'Layers.Ao.Label',
} as const;

export interface DisplayLayerBarProps {
  layers: DisplayLayers;
  onToggle: (key: LayerKey) => void;
  /** Keys the quality tier cannot draw right now. */
  unavailable?: Partial<Record<LayerKey, boolean>>;
}

export function DisplayLayerBar({ layers, onToggle, unavailable = {} }: DisplayLayerBarProps) {
  const t = useLayerT();
  return (
    <div
      role="group"
      aria-label={t('Layers.Group.Label')}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 4,
        padding: 4,
        maxWidth: '100%',
        background: 'color-mix(in srgb, var(--ap-surface) 88%, transparent)',
        border: '1px solid var(--ap-border)',
        borderRadius: 'var(--ap-radius-sm)',
      }}
    >
      {LAYER_KEYS.map((key) => {
        const Icon = ICONS[key];
        const label = t(LABEL_IDS[key]);
        const off = Boolean(unavailable[key]);
        const pressed = layers[key];
        const title = off ? `${label}: ${t('Layers.Unavailable.Label')}` : label;
        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            title={title}
            disabled={off}
            onClick={() => onToggle(key)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 30,
              height: 30,
              padding: 0,
              color: pressed && !off ? 'var(--ap-accent-text)' : 'var(--ap-text)',
              background: pressed && !off ? 'var(--ap-accent-solid)' : 'transparent',
              border: '1px solid var(--ap-border)',
              borderRadius: 'var(--ap-radius-sm)',
              cursor: off ? 'not-allowed' : 'pointer',
              opacity: off ? 0.45 : 1,
            }}
          >
            <Icon size={16} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
