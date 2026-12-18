/**
 * controls.tsx: the small DOM pieces that sit over the 3D demos (ripeness slider, caption, tag).
 *
 * Where it lives: packages/three/src/demos. Only the demos use them; production screens do not.
 * What it gives you: RipenessControl is a labelled slider from 0 to 100 % that names the stage (green, red,
 * blue) next to the value. Caption shows a line of text at the bottom left. Tag labels a half of a comparison.
 * Worth knowing: colours come from the --ap-* tokens, so they follow skin and light/dark.
 */
import { Slider } from '@blue-design/ui';
import { ripeStage } from '../berries';
import { useT } from '../catalog';

export const frame = (h: number): React.CSSProperties => ({ height: h, position: 'relative' });

const overlay: React.CSSProperties = {
  position: 'absolute',
  zIndex: 3,
  padding: '6px 10px',
  background: 'color-mix(in srgb, var(--ap-surface) 90%, transparent)',
  border: '1px solid var(--ap-border)',
  borderRadius: 8,
  color: 'var(--ap-text)',
  font: '12px system-ui, sans-serif',
};

/** Slider over the top left of a scene that drives the berries from green to deep blue. */
export function RipenessControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const t = useT();
  const stage = ripeStage(value);
  const name = t(
    stage === 'green'
      ? 'Three.Ripeness.Green'
      : stage === 'red'
        ? 'Three.Ripeness.Red'
        : 'Three.Ripeness.Blue',
  );
  return (
    <div style={{ ...overlay, left: 8, top: 8, width: 'min(240px, calc(100% - 16px))' }}>
      <Slider
        label={t('Three.Ripeness.Label')}
        value={Math.round(value * 100)}
        min={0}
        max={100}
        onChange={(v) => onChange(v / 100)}
        format={(v) => `${name} · ${v} %`}
      />
    </div>
  );
}

/** A line of text at the bottom left of a scene (the current selection, for example). */
export function Caption({ text }: { text: string }) {
  return (
    <span role="status" style={{ ...overlay, left: 8, bottom: 8, padding: '2px 8px' }}>
      {text}
    </span>
  );
}

/** A name tag at the top left of one half of a comparison. */
export function Tag({ text }: { text: string }) {
  return <span style={{ ...overlay, left: 8, top: 8, padding: '2px 8px' }}>{text}</span>;
}
