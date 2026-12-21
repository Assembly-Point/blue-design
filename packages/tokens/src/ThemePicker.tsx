/**
 * ThemePicker.tsx: the Appearance control where a person picks the skin, the light or dark mode,
 * the text size, the units and the look of the picker itself.
 *
 * Context: this is the "Appearance" section of Settings in every Blue Design app (Settings.tsx renders it
 * through @blue-design/tokens). The choices apply everywhere at once, because they set attributes on
 * <html> that the token CSS reads.
 * What it implements: ThemePicker groups the controls (skin, mode, scale, units) and offers three
 * looks for the picker, chips, a list or swatches, chosen by PickerVariant. Each choice is a button
 * with an icon and a text label, and the current one is shown with aria-pressed. The state comes
 * from the hooks in react.ts, so every instance stays in step.
 * Gotcha: the labels come from catalog.ts, so a new option needs its French and English text there.
 */

import type { Locale } from '@blue-design/i18n/core';
import type { ComponentType, ReactNode } from 'react';
import { ColorCustomizer } from './ColorCustomizer';
import { type MessageKey, useTokensT } from './catalog';
import {
  AutoIcon,
  CheckIcon,
  DensityIcon,
  FilterIcon,
  MoonIcon,
  MotionIcon,
  PaletteIcon,
  RadioOffIcon,
  RadioOnIcon,
  RulerIcon,
  StrengthIcon,
  SunIcon,
  TextSizeIcon,
} from './icons';
import { useTheme, useUnits } from './react';
import {
  DENSITIES,
  type Density,
  MODES,
  MOTIONS,
  type Mode,
  type Motion,
  SCALES,
  SKINS,
  type Skin,
} from './theme';
import { UNITS, type Units } from './units';

export type PickerVariant = 'chips' | 'list' | 'swatches';

const SKIN_KEY: Record<Skin, MessageKey> = {
  default: 'Tokens.Theme.Skin.Default.Label',
  retro: 'Tokens.Theme.Skin.Retro.Label',
  glass: 'Tokens.Theme.Skin.Glass.Label',
  soft: 'Tokens.Theme.Skin.Soft.Label',
  candy: 'Tokens.Theme.Skin.Candy.Label',
  arctic: 'Tokens.Theme.Skin.Arctic.Label',
  sable: 'Tokens.Theme.Skin.Sable.Label',
  violet: 'Tokens.Theme.Skin.Violet.Label',
  rose: 'Tokens.Theme.Skin.Rose.Label',
  foret: 'Tokens.Theme.Skin.Foret.Label',
  folding: 'Tokens.Theme.Skin.Folding.Label',
  storage: 'Tokens.Theme.Skin.Storage.Label',
  bluelist: 'Tokens.Theme.Skin.BlueList.Label',
  hexalt: 'Tokens.Theme.Skin.Hexalt.Label',
  chess: 'Tokens.Theme.Skin.Chess.Label',
  'assembly-point': 'Tokens.Theme.Skin.AssemblyPoint.Label',
};
const MODE_KEY: Record<Mode, MessageKey> = {
  light: 'Tokens.Theme.Mode.Light.Label',
  dark: 'Tokens.Theme.Mode.Dark.Label',
  auto: 'Tokens.Theme.Mode.Auto.Label',
};
const MOTION_KEY: Record<Motion, MessageKey> = {
  system: 'Tokens.Theme.Motion.System',
  reduce: 'Tokens.Theme.Motion.Reduce',
};

const DENSITY_KEY: Record<Density, MessageKey> = {
  comfortable: 'Tokens.Theme.Density.Comfortable',
  compact: 'Tokens.Theme.Density.Compact',
};

const UNIT_KEY: Record<Units, MessageKey> = {
  mm: 'Tokens.Theme.Units.Mm.Label',
  in: 'Tokens.Theme.Units.In.Label',
  both: 'Tokens.Theme.Units.Both.Label',
};

const MODE_ICON: Record<Mode, ComponentType> = { light: SunIcon, dark: MoonIcon, auto: AutoIcon };

const control =
  'inline-flex items-center gap-2 border-[length:var(--ap-border-width)] border-solid border-[var(--ap-border)] bg-[var(--ap-surface-fill)] text-[var(--ap-text)] text-[length:var(--ap-text-sm)] rounded-[var(--ap-radius-md)] px-3 py-2 cursor-pointer transition-colors duration-[var(--ap-dur-fast)] hover:bg-[var(--ap-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-focus)] active:bg-[var(--ap-press)]';
const selected =
  'aria-pressed:bg-[var(--ap-accent-soft)] aria-pressed:border-[var(--ap-accent)] aria-pressed:text-[var(--ap-text)]';
// A segmented control: a muted track holds every option, and the chosen one is a solid accent
// pill, so the current value is readable at a glance in every skin, mode and scale.
const track =
  'inline-flex max-w-full flex-wrap gap-1 rounded-[var(--ap-radius-md)] border-[length:var(--ap-border-width)] border-solid border-[var(--ap-border)] bg-[var(--ap-hover)] p-1 m-0 min-w-0';
const segment =
  'inline-flex items-center gap-2 rounded-[var(--ap-radius-sm)] border-0 bg-transparent px-3 py-1.5 text-[length:var(--ap-text-sm)] font-medium text-[var(--ap-text-muted)] cursor-pointer transition-colors duration-[var(--ap-dur-fast)] hover:text-[var(--ap-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-focus)] aria-pressed:bg-[var(--ap-accent-solid)] aria-pressed:text-[var(--ap-accent-text)] aria-pressed:shadow-[var(--ap-shadow-sm)] active:bg-[var(--ap-press)]';

interface Opt<V> {
  value: V;
  label: string;
  icon?: ReactNode;
}

function Radios<V extends string | number>(props: {
  label: string;
  options: Opt<V>[];
  value: V;
  onChange: (v: V) => void;
  layout?: 'row' | 'column';
}) {
  const { label, options, value, onChange, layout = 'row' } = props;
  return (
    <fieldset
      aria-label={label}
      className={
        layout === 'column' ? 'm-0 flex min-w-0 flex-col gap-2 border-0 p-0' : `${track} w-fit`
      }
    >
      {options.map((o) => {
        const on = o.value === value;
        if (layout === 'column') {
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              className={`${control} ${selected}`}
              onClick={() => onChange(o.value)}
            >
              {o.icon ?? (on ? <RadioOnIcon /> : <RadioOffIcon />)}
              {o.label}
              {on ? (
                <span className="ml-auto">
                  <CheckIcon />
                </span>
              ) : null}
            </button>
          );
        }
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            className={segment}
            onClick={() => onChange(o.value)}
          >
            {o.icon ?? (on ? <RadioOnIcon /> : <RadioOffIcon />)}
            {o.label}
          </button>
        );
      })}
    </fieldset>
  );
}

function Swatch({ skin }: { skin: Skin }) {
  // Scoped data-skin makes the preview use that skin's own tokens, in the current mode.
  return (
    <span
      data-skin={skin}
      className="inline-grid size-10 place-items-center overflow-hidden"
      style={{
        background: 'var(--ap-bg)',
        border: 'var(--ap-border-width) solid var(--ap-border-strong)',
        borderRadius: 'var(--ap-radius-md)',
        boxShadow: 'var(--ap-shadow-sm)',
      }}
    >
      <span
        className="size-4"
        style={{ background: 'var(--ap-accent)', borderRadius: 'var(--ap-radius-sm)' }}
      />
    </span>
  );
}

export function ThemePicker({
  variant = 'chips',
  locale,
  skins = SKINS,
}: {
  variant?: PickerVariant;
  locale?: Locale;
  /**
   * Skins offered in the style list. An app that ships a single brand look
   * (Assembly Point) passes just that skin; one skin hides the list entirely
   * because there is nothing to choose.
   */
  skins?: readonly Skin[];
}) {
  const theme = useTheme();
  const { units, setUnits } = useUnits();
  const tr = useTokensT(locale);
  const skinOptions: Opt<Skin>[] = skins.map((s) => ({
    value: s,
    label: tr(SKIN_KEY[s]),
    icon: variant === 'chips' ? <PaletteIcon /> : undefined,
  }));
  const modeOptions: Opt<Mode>[] = MODES.map((m) => {
    const Icon = MODE_ICON[m];
    return { value: m, label: tr(MODE_KEY[m]), icon: <Icon /> };
  });
  const row = (label: string, icon: ReactNode, body: ReactNode) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[length:var(--ap-text-sm)] font-medium text-[var(--ap-text-muted)]">
        {icon}
        {label}
      </div>
      {body}
    </div>
  );
  const skinRadios = (layout: 'row' | 'column') => (
    <Radios
      label={tr('Tokens.Theme.Skin.Label')}
      options={skinOptions}
      value={theme.skin}
      onChange={(skin) => theme.set({ skin })}
      layout={layout}
    />
  );

  const skinBody =
    variant === 'list' ? (
      skinRadios('column')
    ) : variant === 'swatches' ? (
      <fieldset
        aria-label={tr('Tokens.Theme.Skin.Label')}
        className="m-0 min-w-0 border-0 p-0 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2"
      >
        {skins.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === theme.skin}
            className={`${control} ${selected} flex-col aria-pressed:border-[var(--ap-accent)] aria-pressed:ring-2 aria-pressed:ring-[var(--ap-accent)]`}
            onClick={() => theme.set({ skin: s })}
          >
            <Swatch skin={s} />
            {tr(SKIN_KEY[s])}
          </button>
        ))}
      </fieldset>
    ) : (
      skinRadios('row')
    );

  return (
    <section
      aria-label={tr('Tokens.Theme.Title')}
      className="flex flex-col gap-4 rounded-[var(--ap-radius-lg)] border-[length:var(--ap-border-width)] border-solid border-[var(--ap-border)] bg-[var(--ap-surface-fill)] p-4 text-[var(--ap-text)] shadow-[var(--ap-shadow-md)] backdrop-blur-[var(--ap-blur)]"
    >
      {skins.length > 1 && row(tr('Tokens.Theme.Skin.Label'), <PaletteIcon />, skinBody)}
      {row(
        tr('Tokens.Theme.Mode.Label'),
        <SunIcon />,
        <Radios
          label={tr('Tokens.Theme.Mode.Label')}
          options={modeOptions}
          value={theme.mode}
          onChange={(mode) => theme.setMode(mode)}
        />,
      )}
      {row(
        tr('Tokens.Theme.Scale.Label'),
        <TextSizeIcon />,
        <Radios
          label={tr('Tokens.Theme.Scale.Label')}
          options={SCALES.map((s) => ({ value: s, label: `${s}%` }))}
          value={theme.scale}
          onChange={(scale) => theme.set({ scale })}
        />,
      )}
      {row(
        tr('Tokens.Theme.Motion.Label'),
        <MotionIcon />,
        <Radios
          label={tr('Tokens.Theme.Motion.Label')}
          options={MOTIONS.map((m) => ({ value: m, label: tr(MOTION_KEY[m]) }))}
          value={theme.motion}
          onChange={(motion) => theme.set({ motion })}
        />,
      )}
      {row(
        tr('Tokens.Theme.Density.Label'),
        <DensityIcon />,
        <Radios
          label={tr('Tokens.Theme.Density.Label')}
          options={DENSITIES.map((d) => ({ value: d, label: tr(DENSITY_KEY[d]) }))}
          value={theme.density}
          onChange={(density) => theme.set({ density })}
        />,
      )}
      {row(
        tr('Tokens.Theme.Units.Label'),
        <RulerIcon />,
        <Radios
          label={tr('Tokens.Theme.Units.Label')}
          options={UNITS.map((u) => ({ value: u, label: tr(UNIT_KEY[u]) }))}
          value={units}
          onChange={setUnits}
        />,
      )}
      {row(
        tr('Tokens.Theme.Filter.Title'),
        <FilterIcon />,
        <div className="flex flex-wrap items-center gap-3 text-[length:var(--ap-text-sm)]">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={theme.blue.on}
              onChange={(e) => theme.setBlue({ on: e.target.checked })}
            />
            <span className="text-[var(--ap-text-muted)]">
              <FilterIcon />
            </span>
            {tr('Tokens.Theme.Filter.On.Label')}
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={theme.blue.automatic}
              onChange={(e) => theme.setBlue({ automatic: e.target.checked })}
            />
            <span className="text-[var(--ap-text-muted)]">
              <AutoIcon />
            </span>
            {tr('Tokens.Theme.Filter.Automatic.Label')}
          </label>
          <label className="inline-flex min-w-0 items-center gap-2">
            <span className="text-[var(--ap-text-muted)]">
              <StrengthIcon />
            </span>
            {tr('Tokens.Theme.Filter.Strength.Label')}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={theme.blue.strength}
              onChange={(e) => theme.setBlue({ strength: Number(e.target.value) })}
            />
          </label>
        </div>,
      )}
      <ColorCustomizer tr={tr} />
    </section>
  );
}
