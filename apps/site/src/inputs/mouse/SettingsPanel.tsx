/**
 * SettingsPanel.tsx: every setting of the mouse drawing tool, in groups.
 *
 * Where it lives: apps/site/src/inputs/mouse, beside the canvas in a resizable split.
 * What it does: shows the brush, smoothing, interpolation, prediction, capture and overlay settings.
 * A group opens and closes; the controls inside a group follow the kind chosen (the One Euro filter
 * shows its two sliders, the others a single strength). Each change goes up as a patch.
 * Gotcha: it is memoised, so the canvas can report the pointer on every frame without redrawing it.
 */
import { Button, Checkbox, Slider } from '@blue-design/ui';
import { RotateCcw } from 'lucide-react';
import { memo, type ReactNode, useId } from 'react';
import { useMouseT } from './i18n';
import {
  type BrushSettings,
  INTERP_KINDS,
  PREDICT_KINDS,
  PRESET_IDS,
  RANGES,
  SMOOTH_KINDS,
  WIDTH_KINDS,
} from './settings';

/** Colours offered next to "text colour": bright on dark, still readable on light. */
export const SWATCHES = ['#e8590c', '#f08c00', '#2f9e44', '#1c7ed6', '#7048e8', '#d6336c'] as const;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group rounded-blue-design-sm border border-line bg-panel">
      <summary className="cursor-pointer select-none px-3 py-2 text-sm font-semibold">
        {title}
      </summary>
      <div className="flex flex-col gap-3 border-t border-line px-3 py-3">{children}</div>
    </details>
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="min-h-10 rounded-md border border-line bg-panel px-2 text-sm text-fg"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface Props {
  settings: BrushSettings;
  onChange: (patch: Partial<BrushSettings>) => void;
  onPreset: (id: (typeof PRESET_IDS)[number]) => void;
  onReset: () => void;
}

export const SettingsPanel = memo(function SettingsPanel({
  settings: s,
  onChange,
  onPreset,
  onReset,
}: Props) {
  const t = useMouseT();
  const colorId = useId();
  const opt = <T extends string>(ids: readonly T[], key: (id: T) => string) =>
    ids.map((id) => ({ id, label: key(id) }));
  const px = (v: number) => `${Number(v.toFixed(1))} px`;
  const pct = (v: number) => `${Math.round(v * 100)} %`;

  return (
    <div role="group" aria-label={t('Mouse.Settings.Label')} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {PRESET_IDS.map((id) => (
          <Button key={id} variant="secondary" onClick={() => onPreset(id)}>
            {t(`Mouse.Preset.${id === 'raw' ? 'Raw' : id === 'smooth' ? 'Smooth' : 'Ink'}`)}
          </Button>
        ))}
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-4" aria-hidden />}
          onClick={onReset}
        >
          {t('Mouse.Reset.Action')}
        </Button>
      </div>

      <Group title={t('Mouse.Group.Brush')}>
        <div className="flex flex-col gap-1">
          <span id={colorId} className="text-sm font-medium">
            {t('Mouse.Color')}
          </span>
          <div role="radiogroup" aria-labelledby={colorId} className="flex flex-wrap gap-2">
            {(['auto', ...SWATCHES] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={s.color === c}
                aria-label={c === 'auto' ? t('Mouse.Color.Auto') : c}
                title={c === 'auto' ? t('Mouse.Color.Auto') : c}
                onClick={() => onChange({ color: c })}
                className="size-8 cursor-pointer rounded-full border-2 border-line aria-checked:border-accent-solid aria-checked:ring-2 aria-checked:ring-accent-solid/40"
                style={{ background: c === 'auto' ? 'currentColor' : c }}
              />
            ))}
          </div>
        </div>
        <Slider
          label={t('Mouse.Size')}
          min={RANGES.size[0]}
          max={RANGES.size[1]}
          value={s.size}
          format={px}
          onChange={(size) => onChange({ size })}
        />
        <Slider
          label={t('Mouse.Opacity')}
          min={RANGES.opacity[0]}
          max={RANGES.opacity[1]}
          step={0.05}
          value={s.opacity}
          format={pct}
          onChange={(opacity) => onChange({ opacity })}
        />
        <Choice
          label={t('Mouse.WidthBy')}
          value={s.widthBy}
          options={opt(WIDTH_KINDS, (k) =>
            t(`Mouse.WidthBy.${k === 'fixed' ? 'Fixed' : k === 'pressure' ? 'Pressure' : 'Speed'}`),
          )}
          onChange={(widthBy) => onChange({ widthBy })}
        />
        {s.widthBy !== 'fixed' && (
          <Slider
            label={t('Mouse.WidthMin')}
            min={RANGES.widthMin[0]}
            max={RANGES.widthMin[1]}
            step={0.05}
            value={s.widthMin}
            format={pct}
            onChange={(widthMin) => onChange({ widthMin })}
          />
        )}
      </Group>

      <Group title={t('Mouse.Group.Smoothing')}>
        <Choice
          label={t('Mouse.Smooth.Kind')}
          value={s.smooth}
          options={opt(SMOOTH_KINDS, (k) =>
            t(
              `Mouse.Smooth.${{ off: 'Off', ema: 'Ema', average: 'Average', oneEuro: 'OneEuro', string: 'String' }[k]}`,
            ),
          )}
          onChange={(smooth) => onChange({ smooth })}
        />
        {(s.smooth === 'ema' || s.smooth === 'average' || s.smooth === 'string') && (
          <Slider
            label={t('Mouse.Smooth.Amount')}
            min={0}
            max={1}
            step={0.05}
            value={s.smoothAmount}
            format={pct}
            onChange={(smoothAmount) => onChange({ smoothAmount })}
          />
        )}
        {s.smooth === 'oneEuro' && (
          <>
            <Slider
              label={t('Mouse.Smooth.MinCutoff')}
              min={RANGES.minCutoff[0]}
              max={RANGES.minCutoff[1]}
              step={0.05}
              value={s.minCutoff}
              format={(v) => `${v.toFixed(2)} Hz`}
              onChange={(minCutoff) => onChange({ minCutoff })}
            />
            <Slider
              label={t('Mouse.Smooth.Beta')}
              min={RANGES.beta[0]}
              max={RANGES.beta[1]}
              step={0.001}
              value={s.beta}
              format={(v) => v.toFixed(3)}
              onChange={(beta) => onChange({ beta })}
            />
          </>
        )}
      </Group>

      <Group title={t('Mouse.Group.Interpolation')}>
        <Choice
          label={t('Mouse.Interp.Kind')}
          value={s.interp}
          options={opt(INTERP_KINDS, (k) =>
            t(
              `Mouse.Interp.${{ off: 'Off', linear: 'Linear', quadratic: 'Quadratic', catmull: 'Catmull' }[k]}`,
            ),
          )}
          onChange={(interp) => onChange({ interp })}
        />
        {s.interp !== 'off' && (
          <Slider
            label={t('Mouse.Interp.Spacing')}
            min={RANGES.spacing[0]}
            max={RANGES.spacing[1]}
            step={0.5}
            value={s.spacing}
            format={px}
            onChange={(spacing) => onChange({ spacing })}
          />
        )}
      </Group>

      <Group title={t('Mouse.Group.Prediction')}>
        <Choice
          label={t('Mouse.Predict.Kind')}
          value={s.predict}
          options={opt(PREDICT_KINDS, (k) =>
            t(
              `Mouse.Predict.${{ off: 'Off', velocity: 'Velocity', acceleration: 'Acceleration', native: 'Native' }[k]}`,
            ),
          )}
          onChange={(predict) => onChange({ predict })}
        />
        {(s.predict === 'velocity' || s.predict === 'acceleration') && (
          <>
            <Slider
              label={t('Mouse.Predict.Lookahead')}
              min={RANGES.lookahead[0]}
              max={RANGES.lookahead[1]}
              step={4}
              value={s.lookahead}
              format={(v) => `${v} ms`}
              onChange={(lookahead) => onChange({ lookahead })}
            />
            <Slider
              label={t('Mouse.Predict.Damping')}
              min={0}
              max={1}
              step={0.05}
              value={s.damping}
              format={pct}
              onChange={(damping) => onChange({ damping })}
            />
          </>
        )}
      </Group>

      <Group title={t('Mouse.Group.Capture')}>
        <Checkbox
          label={t('Mouse.Capture.Coalesced')}
          checked={s.coalesced}
          onChange={(e) => onChange({ coalesced: e.target.checked })}
        />
      </Group>

      <Group title={t('Mouse.Group.Overlays')}>
        <Checkbox
          label={t('Mouse.Overlay.Raw')}
          checked={s.showRaw}
          onChange={(e) => onChange({ showRaw: e.target.checked })}
        />
        <Checkbox
          label={t('Mouse.Overlay.Control')}
          checked={s.showControl}
          onChange={(e) => onChange({ showControl: e.target.checked })}
        />
        <Checkbox
          label={t('Mouse.Overlay.Prediction')}
          checked={s.showPrediction}
          onChange={(e) => onChange({ showPrediction: e.target.checked })}
        />
      </Group>
    </div>
  );
});
