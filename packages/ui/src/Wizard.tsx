/**
 * Wizard.tsx: a guided, numbered step flow (setup, import, onboarding) with a step bar,
 * per-step validation, Back, Skip, Next and Finish.
 *
 * Where it lives: packages/ui. The rules (next, back, jump, skip, progress) are pure and live in
 * wizardState.ts; this file only draws them. The parent owns the state (controlled): pass `state`
 * and `onChange`, so the app can keep the step in the URL (?step=) and restore it from a link.
 *
 * What it gives you: a numbered step bar (done steps are clickable, the current step is marked,
 * a step with an error is marked), a progress bar, one step's content from renderStep, inline
 * errors from each step's validate (Next is blocked until it passes), Enter to go on, and Escape
 * to ask before cancelling. On a phone the step bar collapses to "Étape 2 sur 5".
 *
 * Worth knowing: the primary action (Next, or Finish on the last step) is the last button, on the
 * right. Answer through setAnswer so the error clears as soon as the value changes.
 */
import { AlertCircle, ArrowLeft, ArrowRight, Check, Flag, SkipForward, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useState } from 'react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { cn } from './cn';
import { Progress } from './Progress';
import {
  answerStep,
  backStep,
  jumpToStep,
  nextStep,
  skipStep,
  type WizardState,
  wizardProgress,
} from './wizardState';

export interface WizardStepDef {
  id: string;
  /** Shown in the step bar and as the step heading. */
  title: string;
  /** A required step must be answered before the wizard moves past it. */
  required?: boolean;
  /** Returns an error message to block Next, or null when the answer is fine. */
  validate?: (answer: unknown) => string | null;
}

export interface WizardStepApi {
  answer: unknown;
  setAnswer: (value: unknown) => void;
}

export interface WizardProps {
  steps: readonly WizardStepDef[];
  state: WizardState;
  onChange: (next: WizardState) => void;
  /** Draws the content of the current step. */
  renderStep: (index: number, api: WizardStepApi) => ReactNode;
  /** Called with every answer when the last step is passed. */
  onFinish: (answers: Readonly<Record<string, unknown>>) => void;
  /** Called after the user confirms that they want to quit. */
  onCancel?: () => void;
  className?: string;
}

interface StepError {
  step: number;
  message: string;
}

const circleTone = {
  current: 'bg-acc-solid text-acc-fg border-transparent',
  done: 'bg-acc/15 text-acc border-acc',
  error: 'border-[var(--ap-danger)] text-[var(--ap-danger)]',
  todo: 'border-line text-mute',
} as const;

export function Wizard({
  steps,
  state,
  onChange,
  renderStep,
  onFinish,
  onCancel,
  className,
}: WizardProps) {
  const t = useUiT();
  const [error, setError] = useState<StepError | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const total = steps.length;
  const current = state.current;
  const def = steps[current];
  const isLast = current === total - 1;
  const progress = wizardProgress(state);
  const answer = def ? state.answers[def.id] : undefined;
  const shownError = error && error.step === current ? error.message : null;

  const stepState = (index: number, id: string): keyof typeof circleTone => {
    if (shownError && error?.step === index) return 'error';
    if (index === current) return 'current';
    if (state.answers[id] !== undefined || state.skipped.includes(id)) return 'done';
    return 'todo';
  };

  const move = (result: { state: WizardState; refused: boolean }) => {
    setError(null);
    if (!result.refused) onChange(result.state);
  };

  const advance = () => {
    if (!def) return;
    const message = def.validate?.(answer) ?? null;
    if (message) {
      setError({ step: current, message });
      return;
    }
    if (isLast) {
      if (def.required && answer === undefined) {
        setError({ step: current, message: t('Ui.Wizard.Required.Error') });
        return;
      }
      setError(null);
      onFinish(state.answers);
      return;
    }
    const result = nextStep(state);
    if (result.refused) {
      setError({ step: current, message: t('Ui.Wizard.Required.Error') });
      return;
    }
    move(result);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setConfirmCancel((open) => !open);
      return;
    }
    const target = event.target as HTMLElement;
    const isTextField =
      target instanceof HTMLInputElement && target.type !== 'checkbox' && target.type !== 'radio';
    if (event.key === 'Enter' && isTextField) {
      event.preventDefault();
      advance();
    }
  };

  const stepButtonTitle = (index: number) =>
    t('Ui.Wizard.Jump.Label', { step: index + 1, title: steps[index]?.title ?? '' });

  return (
    <section
      className={cn('flex flex-col gap-4', className)}
      aria-label={t('Ui.Wizard.Steps.Label')}
      onKeyDown={onKeyDown}
    >
      <Progress
        value={progress.done}
        max={Math.max(1, progress.total)}
        label={t('Ui.Wizard.Progress.Label')}
      />

      <nav aria-label={t('Ui.Wizard.Steps.Label')}>
        <ol className="hidden flex-wrap items-center gap-2 sm:flex">
          {steps.map((step, index) => {
            const tone = stepState(index, step.id);
            const clickable = index !== current && (tone === 'done' || index < current);
            const circle = (
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums',
                  circleTone[tone],
                )}
              >
                {tone === 'done' ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : tone === 'error' ? (
                  <AlertCircle className="size-4" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
            );
            return (
              <li key={step.id} className="flex items-center gap-2">
                {clickable ? (
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-blue-design px-1 py-0.5 text-sm text-fg hover:bg-ap-hover hover:text-acc active:bg-ap-press"
                    aria-label={stepButtonTitle(index)}
                    onClick={() => move(jumpToStep(state, index))}
                  >
                    {circle}
                    <span>{step.title}</span>
                  </button>
                ) : (
                  <span
                    className={cn(
                      'flex items-center gap-2 px-1 py-0.5 text-sm',
                      index === current ? 'font-semibold text-fg' : 'text-mute',
                    )}
                    aria-current={index === current ? 'step' : undefined}
                  >
                    {circle}
                    <span>{step.title}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="m-0 text-sm font-semibold text-fg sm:hidden">
          {t('Ui.Wizard.Position.Label', { step: current + 1, total })}
          {def ? ` · ${def.title}` : ''}
        </p>
      </nav>

      <div className="flex min-h-40 flex-col gap-3">
        {def ? <h2 className="m-0 text-xl font-semibold">{def.title}</h2> : null}
        {def
          ? renderStep(current, {
              answer,
              setAnswer: (value) => {
                setError(null);
                onChange(answerStep(state, def.id, value));
              },
            })
          : null}
        {shownError ? (
          <p role="alert" className="m-0 flex items-start gap-2 text-sm text-[var(--ap-danger)]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{shownError}</span>
          </p>
        ) : null}
      </div>

      {confirmCancel ? (
        <div
          role="group"
          aria-label={t('Ui.Wizard.CancelConfirm.Title')}
          className="flex flex-wrap items-center justify-between gap-3 rounded-blue-design border border-line p-3"
        >
          <span className="text-sm font-semibold">{t('Ui.Wizard.CancelConfirm.Title')}</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              icon={<ArrowLeft className="size-4" />}
              onClick={() => setConfirmCancel(false)}
            >
              {t('Ui.Wizard.CancelConfirm.Keep.Action')}
            </Button>
            <Button
              variant="danger"
              icon={<X className="size-4" />}
              onClick={() => {
                setConfirmCancel(false);
                onCancel?.();
              }}
            >
              {t('Ui.Wizard.CancelConfirm.Quit.Action')}
            </Button>
          </div>
        </div>
      ) : null}

      <footer className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          icon={<X className="size-4" />}
          onClick={() => setConfirmCancel(true)}
          disabled={!onCancel}
        >
          {t('Ui.Wizard.Cancel.Action')}
        </Button>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="secondary"
            icon={<ArrowLeft className="size-4" />}
            disabled={current === 0}
            onClick={() => move(backStep(state))}
          >
            {t('Ui.Wizard.Back.Action')}
          </Button>
          {def && !def.required && !isLast ? (
            <Button
              variant="ghost"
              icon={<SkipForward className="size-4" />}
              onClick={() => move(skipStep(state))}
            >
              {t('Ui.Wizard.Skip.Action')}
            </Button>
          ) : null}
          {isLast ? (
            <Button variant="primary" icon={<Flag className="size-4" />} onClick={advance}>
              {t('Ui.Wizard.Finish.Action')}
            </Button>
          ) : (
            <Button variant="primary" icon={<ArrowRight className="size-4" />} onClick={advance}>
              {t('Ui.Wizard.Next.Action')}
            </Button>
          )}
        </div>
      </footer>
    </section>
  );
}
