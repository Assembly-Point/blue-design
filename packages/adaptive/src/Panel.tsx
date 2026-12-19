/**
 * Panel.tsx: the adaptive performance settings panel and its building blocks
 * This is the screen where a person sees and controls adaptive performance: which mode is active, why, and what to change.
 * AdaptivePerformancePanel is the full panel, and PerformanceSettings is an alias kept for older imports.
 * The smaller pieces (ModeSwitch, SignalList, WhyList, EffectToggles, UndoStrip, Fps, DeviceSimulator) can also be used alone in demos and tests.
 * DeviceSimulator lets someone pretend to be a weak phone, which is how the e2e tests exercise economy mode.
 * Every change goes through getAdaptive(), so the panel never keeps its own copy of the state.
 * Labels come from messages.ts in French and English, and icons come from lucide-react.
 */

import { RadioGroup } from '@blue-design/ui';
import {
  Activity,
  Box,
  ChartLine,
  Droplets,
  Film,
  Gauge,
  Layers,
  type LucideIcon,
  RefreshCw,
  RotateCcw,
  Scale,
  Smartphone,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { getAdaptive } from './adaptive';
import { BatteryLeaf } from './BatteryLeaf';
import {
  currentLang,
  effectLabel,
  modeName,
  msg,
  reasonText,
  signalName,
  valueText,
} from './catalog';
import { WEAK_DEVICE } from './controller';
import { useAdaptive } from './hooks';
import { EFFECT_KEYS, type EffectKey, type PerfMode, type PerfPref, type Signal } from './types';

const MODE_ICON: Record<PerfMode, (p: { size?: number }) => React.ReactNode> = {
  full: (p) => <Gauge size={p.size ?? 18} aria-hidden />,
  balanced: (p) => <Scale size={p.size ?? 18} aria-hidden />,
  economy: (p) => <BatteryLeaf size={p.size ?? 18} />,
};

const EFFECT_ICON: Record<EffectKey, LucideIcon> = {
  motion: Film,
  blur: Droplets,
  shadows: Layers,
  three: Box,
  charts: ChartLine,
  polling: RefreshCw,
};

const PREFS: PerfPref[] = ['auto', 'full', 'balanced', 'economy'];

export function ModeIcon({ mode, size }: { mode: PerfMode; size?: number }) {
  return <>{MODE_ICON[mode]({ size })}</>;
}

const level = (s: Signal): 'ok' | 'warn' | 'bad' | 'unknown' =>
  s.weight >= 30 ? 'bad' : s.weight > 0 ? 'warn' : s.value === null ? 'unknown' : 'ok';

/** Segmented Auto / Full / Balanced / Economy control: native radios, so arrow keys and Tab just work. */
export function ModeSwitch({ compact = false }: { compact?: boolean }) {
  const s = useAdaptive();
  const lang = currentLang();
  const c = getAdaptive();
  const label = (p: PerfPref) =>
    p === 'auto' ? msg('Adaptive.Panel.Mode.Auto.Title', lang) : modeName(p, lang);
  return (
    <RadioGroup<PerfPref>
      label={msg('Adaptive.Panel.Mode.Label', lang)}
      hideLabel
      name="apds-perf-pref"
      orientation="horizontal"
      value={s.pref}
      onChange={(p) => c.setPref(p)}
      options={PREFS.map((p) => ({
        value: p,
        // Compact mode shows the icon only; the name stays for screen readers and as a tooltip.
        label: compact ? (
          <span className="sr-only" title={label(p)}>
            {label(p)}
          </span>
        ) : (
          label(p)
        ),
        icon: p === 'auto' ? <Sparkles size={16} aria-hidden /> : <ModeIcon mode={p} size={16} />,
      }))}
    />
  );
}

/** Buttons that fake a weak device so the switch can be watched. Demo and docs only. */
export function DeviceSimulator() {
  const s = useAdaptive();
  const lang = currentLang();
  const c = getAdaptive();
  return (
    <fieldset className="blue-design-adp__actions blue-design-adp__bare">
      <legend className="blue-design-adp__sr">{msg('Adaptive.Panel.Simulate.Label', lang)}</legend>
      <button
        type="button"
        className="blue-design-adp__btn blue-design-adp__btn--line"
        aria-pressed={s.simulated}
        onClick={() => c.simulate(WEAK_DEVICE)}
      >
        <Smartphone size={16} aria-hidden />
        <span>{msg('Adaptive.Panel.Simulate.Weak.Action', lang)}</span>
      </button>
      <button
        type="button"
        className="blue-design-adp__btn blue-design-adp__btn--line"
        aria-pressed={!s.simulated}
        onClick={() => c.simulate(null)}
      >
        <Activity size={16} aria-hidden />
        <span>{msg('Adaptive.Panel.Simulate.Normal.Action', lang)}</span>
      </button>
    </fieldset>
  );
}

export function UndoStrip() {
  const s = useAdaptive();
  const lang = currentLang();
  if (!s.undo) return null;
  return (
    <div className="blue-design-adp__undo" role="status">
      <ModeIcon mode={s.undo.to} size={16} />
      <span>
        {msg('Adaptive.Panel.Undo.Switched.Title', lang)} {modeName(s.undo.to, lang).toLowerCase()}
      </span>
      <button
        type="button"
        className="blue-design-adp__btn blue-design-adp__btn--line"
        onClick={() => getAdaptive().undoAuto()}
      >
        <Undo2 size={16} aria-hidden />
        <span>{msg('Adaptive.Panel.Undo.Action', lang)}</span>
      </button>
    </div>
  );
}

export function SignalList() {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <ul className="blue-design-adp__list" aria-label={msg('Adaptive.Panel.Signals.Title', lang)}>
      {s.recommendation.signals.map((g) => (
        <li key={g.id} className="blue-design-adp__row">
          <span className="blue-design-adp__dot" data-level={level(g)} aria-hidden />
          <span>{signalName(g.id, lang)}</span>
          <span className="blue-design-adp__mute">{valueText(g, lang)}</span>
        </li>
      ))}
    </ul>
  );
}

export function EffectToggles() {
  const s = useAdaptive();
  const lang = currentLang();
  const c = getAdaptive();
  return (
    <fieldset className="blue-design-adp__bare">
      <legend className="blue-design-adp__sr">{msg('Adaptive.Panel.Effects.Title', lang)}</legend>
      {EFFECT_KEYS.map((k) => {
        const Icon = EFFECT_ICON[k];
        return (
          <label key={k} className="blue-design-adp__toggle">
            <input
              type="checkbox"
              checked={s.effects[k]}
              onChange={(e) => c.setEffect(k, e.target.checked)}
            />
            <Icon size={16} aria-hidden />
            <span>{effectLabel(k, lang)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function WhyList() {
  const s = useAdaptive();
  const lang = currentLang();
  const reasons = s.recommendation.reasons;
  return (
    <details className="blue-design-adp__why">
      <summary>
        <Activity size={16} aria-hidden />
        {msg('Adaptive.Panel.Why.Title', lang)}
      </summary>
      {s.pref !== 'auto' && (
        <p className="blue-design-adp__mute">{msg('Adaptive.Panel.Why.ByYou.Description', lang)}</p>
      )}
      {reasons.length === 0 ? (
        <p className="blue-design-adp__mute">{msg('Adaptive.Panel.Why.Empty', lang)}</p>
      ) : (
        <ul className="blue-design-adp__list">
          {reasons.map((r) => (
            <li key={r.id} className="blue-design-adp__row">
              <span className="blue-design-adp__dot" data-level={level(r)} aria-hidden />
              <span>{reasonText(r, lang)}</span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

export function Fps() {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <span className="blue-design-adp__mute" aria-live="off">
      {msg('Adaptive.Panel.Fps.Label', lang)}:{' '}
      {s.frames ? Math.round(s.frames.fps) : msg('Adaptive.Panel.Fps.Measuring.Loading', lang)}
    </span>
  );
}

export function Heading() {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <div className="blue-design-adp__head">
      <span className="blue-design-adp__icon">
        <ModeIcon mode={s.mode} size={22} />
      </span>
      <div>
        <h3>{modeName(s.mode, lang)}</h3>
        <div className="blue-design-adp__sub">
          {s.pref === 'auto'
            ? msg('Adaptive.Panel.Heading.ChosenAuto.Description', lang)
            : msg('Adaptive.Panel.Heading.ChosenByYou.Description', lang)}
        </div>
      </div>
      <Fps />
    </div>
  );
}

/** The full panel: mode, switch, live signals, effect toggles, Why, Reset. */
export function AdaptivePerformancePanel({ simulator = false }: { simulator?: boolean }) {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <section
      className="blue-design-adp"
      data-mode={s.mode}
      aria-label={msg('Adaptive.Panel.Title', lang)}
    >
      <Heading />
      <UndoStrip />
      <ModeSwitch />
      {simulator && <DeviceSimulator />}
      <h4>{msg('Adaptive.Panel.Signals.Title', lang)}</h4>
      <SignalList />
      <h4>{msg('Adaptive.Panel.Effects.Title', lang)}</h4>
      <EffectToggles />
      <WhyList />
      <div className="blue-design-adp__actions">
        <button
          type="button"
          className="blue-design-adp__btn blue-design-adp__btn--line"
          onClick={() => getAdaptive().reset()}
        >
          <RotateCcw size={16} aria-hidden />
          <span>{msg('Adaptive.Panel.Reset.Action', lang)}</span>
        </button>
      </div>
    </section>
  );
}

/** Section body for the shell settings: the panel without a frame of its own. */
export const PerformanceSettings = AdaptivePerformancePanel;
