/**
 * Panel.tsx: the adaptive performance settings panel and its building blocks
 * This is the screen where a person sees and controls adaptive performance: which mode is active, why, and what to change.
 * AdaptivePerformancePanel is the full panel, and PerformanceSettings is an alias kept for older imports.
 * The smaller pieces (ModeSwitch, SignalList, WhyList, EffectToggles, UndoStrip, Fps, DeviceSimulator) can also be used alone in demos and tests.
 * DeviceSimulator lets someone pretend to be a weak phone, which is how the e2e tests exercise economy mode.
 * Every change goes through getAdaptive(), so the panel never keeps its own copy of the state.
 * Labels come from messages.ts in French and English, and icons come from lucide-react.
 */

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
import { WEAK_DEVICE } from './controller';
import { useAdaptive } from './hooks';
import {
  currentLang,
  EFFECT_LABEL,
  MSG,
  modeName,
  reasonText,
  SIGNAL_NAME,
  t,
  valueText,
} from './messages';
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
  const label = (p: PerfPref) => (p === 'auto' ? t(MSG.auto, lang) : modeName(p, lang));
  return (
    <fieldset className="apds-adp__seg">
      <legend className="apds-adp__sr">{t(MSG.mode, lang)}</legend>
      {PREFS.map((p) => (
        <label key={p} className="apds-adp__btn" title={compact ? label(p) : undefined}>
          <input
            type="radio"
            name="apds-perf-pref"
            className="apds-adp__sr"
            checked={s.pref === p}
            onChange={() => c.setPref(p)}
          />
          {p === 'auto' ? <Sparkles size={16} aria-hidden /> : <ModeIcon mode={p} size={16} />}
          <span>{label(p)}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Buttons that fake a weak device so the switch can be watched. Demo and docs only. */
export function DeviceSimulator() {
  const s = useAdaptive();
  const lang = currentLang();
  const c = getAdaptive();
  return (
    <fieldset className="apds-adp__actions apds-adp__bare">
      <legend className="apds-adp__sr">{t(MSG.simulate, lang)}</legend>
      <button
        type="button"
        className="apds-adp__btn apds-adp__btn--line"
        aria-pressed={s.simulated}
        onClick={() => c.simulate(WEAK_DEVICE)}
      >
        <Smartphone size={16} aria-hidden />
        <span>{t(MSG.weak, lang)}</span>
      </button>
      <button
        type="button"
        className="apds-adp__btn apds-adp__btn--line"
        aria-pressed={!s.simulated}
        onClick={() => c.simulate(null)}
      >
        <Activity size={16} aria-hidden />
        <span>{t(MSG.normal, lang)}</span>
      </button>
    </fieldset>
  );
}

export function UndoStrip() {
  const s = useAdaptive();
  const lang = currentLang();
  if (!s.undo) return null;
  return (
    <div className="apds-adp__undo" role="status">
      <ModeIcon mode={s.undo.to} size={16} />
      <span>
        {t(MSG.switched, lang)} {modeName(s.undo.to, lang).toLowerCase()}
      </span>
      <button
        type="button"
        className="apds-adp__btn apds-adp__btn--line"
        onClick={() => getAdaptive().undoAuto()}
      >
        <Undo2 size={16} aria-hidden />
        <span>{t(MSG.undo, lang)}</span>
      </button>
    </div>
  );
}

export function SignalList() {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <ul className="apds-adp__list" aria-label={t(MSG.signals, lang)}>
      {s.recommendation.signals.map((g) => (
        <li key={g.id} className="apds-adp__row">
          <span className="apds-adp__dot" data-level={level(g)} aria-hidden />
          <span>{t(SIGNAL_NAME[g.id], lang)}</span>
          <span className="apds-adp__mute">{valueText(g, lang)}</span>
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
    <fieldset className="apds-adp__bare">
      <legend className="apds-adp__sr">{t(MSG.effects, lang)}</legend>
      {EFFECT_KEYS.map((k) => {
        const Icon = EFFECT_ICON[k];
        return (
          <label key={k} className="apds-adp__toggle">
            <input
              type="checkbox"
              checked={s.effects[k]}
              onChange={(e) => c.setEffect(k, e.target.checked)}
            />
            <Icon size={16} aria-hidden />
            <span>{t(EFFECT_LABEL[k], lang)}</span>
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
    <details className="apds-adp__why">
      <summary>
        <Activity size={16} aria-hidden />
        {t(MSG.why, lang)}
      </summary>
      {s.pref !== 'auto' && <p className="apds-adp__mute">{t(MSG.whyYou, lang)}</p>}
      {reasons.length === 0 ? (
        <p className="apds-adp__mute">{t(MSG.whyNone, lang)}</p>
      ) : (
        <ul className="apds-adp__list">
          {reasons.map((r) => (
            <li key={r.id} className="apds-adp__row">
              <span className="apds-adp__dot" data-level={level(r)} aria-hidden />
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
    <span className="apds-adp__mute" aria-live="off">
      {t(MSG.fps, lang)}: {s.frames ? Math.round(s.frames.fps) : t(MSG.measuring, lang)}
    </span>
  );
}

export function Heading() {
  const s = useAdaptive();
  const lang = currentLang();
  return (
    <div className="apds-adp__head">
      <span className="apds-adp__icon">
        <ModeIcon mode={s.mode} size={22} />
      </span>
      <div>
        <h3>{modeName(s.mode, lang)}</h3>
        <div className="apds-adp__sub">
          {s.pref === 'auto' ? t(MSG.chosenAuto, lang) : t(MSG.chosenByYou, lang)}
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
    <section className="apds-adp" data-mode={s.mode} aria-label={t(MSG.title, lang)}>
      <Heading />
      <UndoStrip />
      <ModeSwitch />
      {simulator && <DeviceSimulator />}
      <h4>{t(MSG.signals, lang)}</h4>
      <SignalList />
      <h4>{t(MSG.effects, lang)}</h4>
      <EffectToggles />
      <WhyList />
      <div className="apds-adp__actions">
        <button
          type="button"
          className="apds-adp__btn apds-adp__btn--line"
          onClick={() => getAdaptive().reset()}
        >
          <RotateCcw size={16} aria-hidden />
          <span>{t(MSG.reset, lang)}</span>
        </button>
      </div>
    </section>
  );
}

/** Section body for the shell settings: the panel without a frame of its own. */
export const PerformanceSettings = AdaptivePerformancePanel;
