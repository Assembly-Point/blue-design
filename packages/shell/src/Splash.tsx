/**
 * Splash.tsx: the boot loader that covers the app while it starts, and only when starting is slow.
 *
 * Context: every Blue Design app shows a splash while it loads. A flash of a loader on a fast start looks
 * worse than none, so this one waits before it appears.
 * What it implements: Splash takes a `ready` flag from the app and shows a progress indicator after
 * delayMs (400 ms by default). Any key or tap skips it, and it stays still when the person prefers reduced
 * motion. The bar percentage is computed by splash-math.ts.
 * Gotcha: set `ready` as soon as the app can render, or the splash stays on screen.
 */
import { Loader2, SkipForward } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { useT } from './catalog';
import { Btn } from './parts';
import { isWarmStart, markStarted } from './session-start';
import { splashBarPercent } from './splash-math';
import './shell.css';

/**
 * Boot loader. Shown only when loading takes longer than `delayMs` (no flash on fast loads),
 * skippable, and static under reduced motion. Set `ready` when the app can render.
 */
export function Splash({
  ready,
  delayMs = 400,
  logo,
  title,
  progress,
  build,
}: {
  ready: boolean;
  delayMs?: number;
  logo?: ReactNode;
  title?: string;
  /** 0 to 1 when the loader knows how far it is; omit for an indeterminate bar. */
  progress?: number;
  /**
   * A small line under the bar, for example the version and build age ("v0.2.0, built 3 h ago"),
   * as Chess shows it. It tells a tester at a glance which build is starting.
   */
  build?: string;
}) {
  const pct = splashBarPercent(progress);
  const t = useT();
  const [late, setLate] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [warm] = useState(isWarmStart);
  useEffect(() => {
    markStarted();
  }, []);
  useEffect(() => {
    const id = setTimeout(() => setLate(true), delayMs);
    return () => clearTimeout(id);
  }, [delayMs]);
  useEffect(() => {
    if (!late) return;
    // Any key or tap skips, as in Chess: a person pressing something wants the app, not the logo.
    // Modifier keys alone do not count, so Ctrl+R or a shortcut chord in progress is left alone.
    const onKey = (e: KeyboardEvent) => {
      if (!['Control', 'Meta', 'Alt', 'Shift'].includes(e.key)) setSkipped(true);
    };
    const onPointer = () => setSkipped(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [late]);
  if (warm || ready || skipped || !late) return null;
  return (
    <div className="aps aps-splash" role="status" aria-label={t('Shell.Loading.Label')}>
      {logo}
      {title && <strong style={{ fontSize: '1.25rem' }}>{title}</strong>}
      <div className="aps-bar" aria-hidden>
        {pct === null ? <i /> : <i style={{ width: `${pct}%`, animation: 'none' }} />}
      </div>
      <span className="aps-mute" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
        <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden />
        {t('Shell.Loading.Label')}
      </span>
      {build && (
        <span className="aps-mute" style={{ fontSize: 12 }}>
          {build}
        </span>
      )}
      <Btn
        className="aps-ghost"
        icon={<SkipForward size={16} />}
        label={t('Shell.Splash.Skip.Action')}
        onClick={() => setSkipped(true)}
      />
    </div>
  );
}
