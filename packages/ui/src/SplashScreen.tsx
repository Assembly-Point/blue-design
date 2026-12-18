/**
 * SplashScreen.tsx: the start-up screen, ported from Card Studio (its index.html splash).
 *
 * Where it lives: packages/ui. Show it until the app has mounted, or inside a page section
 * with `contained` (demo and previews). Pass `steps` to show what the app is loading right now,
 * one line per step, with its real state from the app; without steps it shows the status line
 * and an indeterminate bar.
 *
 * Worth knowing: every visible string comes in as a prop, so the app translates it. The
 * "taking longer than usual" hint appears after 8 seconds only when `slowLabel`, `retryLabel`
 * and `onRetry` are all given. Colours come from the --ap-* tokens, so every skin and light/dark
 * mode works.
 */
import { RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';
import { SplashMark3D } from './SplashMark3D';
import './SplashScreen.css';

export type SplashStepState = 'pending' | 'running' | 'done' | 'error';

export interface SplashStep {
  id: string;
  label: string;
  state: SplashStepState;
}

export interface SplashScreenProps {
  /** Brand line, for example "CARD STUDIO". Passed in so the app sets its own name. */
  title: ReactNode;
  /** Logo shown above the title. Leave out to show the animated Card Studio mark. */
  logo?: ReactNode;
  /** The current line, for example "Opening your booklets…". Also the bar's accessible name. */
  status: string;
  /** Loading steps, in order. Each one shows its own state. */
  steps?: SplashStep[];
  /** 0 to 100 for a known amount of work. Leave out for an indeterminate bar. */
  progress?: number;
  /** Shown after 8 seconds if the app has not mounted. */
  slowLabel?: string;
  retryLabel?: string;
  onRetry?: () => void;
  /** Fill the parent (a page section) instead of the whole window. */
  contained?: boolean;
  className?: string;
}

export function SplashScreen({
  title,
  logo,
  status,
  steps,
  progress,
  slowLabel,
  retryLabel,
  onRetry,
  contained = false,
  className,
}: SplashScreenProps) {
  const indeterminate = progress === undefined;
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, progress));
  const showHint = Boolean(slowLabel && retryLabel && onRetry);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn('ap-splash', contained && 'ap-splash--contained', className)}
    >
      <div className="ap-splash-blob ap-splash-blob--a" aria-hidden="true" />
      <div className="ap-splash-blob ap-splash-blob--b" aria-hidden="true" />
      <div className="ap-splash-blob ap-splash-blob--c" aria-hidden="true" />

      <div className="ap-splash-sketch" aria-hidden="true">
        <div className="ap-splash-skeleton">
          <div className="ap-splash-sk ap-splash-sk-bar" />
          <div className="ap-splash-sk-row">
            <div className="ap-splash-sk ap-splash-sk-tile" />
            <div className="ap-splash-sk ap-splash-sk-tile" />
            <div className="ap-splash-sk ap-splash-sk-tile" />
          </div>
          <div className="ap-splash-sk-row">
            <div className="ap-splash-sk ap-splash-sk-tile" />
            <div className="ap-splash-sk ap-splash-sk-tile" />
            <div className="ap-splash-sk ap-splash-sk-tile" />
          </div>
          <div className="ap-splash-sk ap-splash-sk-line" />
        </div>
      </div>

      <div className="ap-splash-card">
        {logo ? (
          <div className="ap-splash-logo" aria-hidden="true">
            {logo}
          </div>
        ) : (
          <SplashMark3D />
        )}
        <p className="ap-splash-title">{title}</p>
        <p className="ap-splash-status">{status}</p>

        {steps && steps.length > 0 ? (
          <ol className="ap-splash-steps">
            {steps.map((step) => (
              <li key={step.id} className="ap-splash-step" data-state={step.state}>
                <span className="ap-splash-mark" aria-hidden="true" />
                <span>{step.label}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <div
          role="progressbar"
          aria-label={status}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={indeterminate ? undefined : percent}
          className="ap-splash-progress"
        >
          <span
            className={cn('ap-splash-bar', indeterminate && 'ap-splash-bar--indeterminate')}
            style={indeterminate ? undefined : { width: `${percent}%` }}
          />
        </div>
      </div>

      {showHint ? (
        <p className="ap-splash-hint">
          {slowLabel}{' '}
          <button type="button" className="ap-splash-retry" onClick={onRetry}>
            <RotateCw size={12} aria-hidden />
            {retryLabel}
          </button>
        </p>
      ) : null}
    </div>
  );
}
