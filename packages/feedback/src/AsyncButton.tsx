/**
 * AsyncButton.tsx: a button that runs a slow action and shows what is happening.
 *
 * Where it lives: packages/feedback, the notification and feedback kit that every app uses
 * through @blue-design/feedback. Use it for any button that saves, sends or deletes something over
 * the network, so the person always sees the state of the action.
 *
 * What it gives you: one button that moves through idle, pending (with a Cancel), success
 * (with a tick and the doneLabel) and error (with a Retry). The state machine comes from
 * useAsync in hooks.ts, which is built on the framework-free runner in async.ts.
 *
 * Worth knowing: the running action is aborted when the button unmounts, so a closed page
 * never finishes a half-done write in the background. Every button still needs an icon.
 */
import { Check, Loader2, RotateCcw, Save, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AsyncState } from './async';
import { useFeedbackT } from './catalog';
import { useAsync } from './hooks';
import { Btn, muted } from './ui';

/** Idle, pending (with Cancel), success, and error (with Retry) in one place. Aborts on unmount. */
export function AsyncButton<T>({
  action,
  children,
  icon = <Save className="size-4" aria-hidden />,
  doneLabel,
  tone = 'primary',
  onDone,
}: {
  action: (signal: AbortSignal) => Promise<T>;
  children: ReactNode;
  icon?: ReactNode;
  doneLabel?: string;
  tone?: 'plain' | 'primary' | 'danger';
  onDone?: (data: T) => void;
}) {
  const t = useFeedbackT();
  const a = useAsync<T, []>(action);
  const go = async () => {
    const data = await a.run();
    if (data !== undefined && onDone) onDone(data);
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {a.status === 'pending' ? (
        <>
          <Btn
            tone={tone}
            aria-busy="true"
            disabled
            icon={<Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />}
          >
            {t('Feedback.AsyncButton.Loading')}
          </Btn>
          <Btn icon={<X className="size-4" aria-hidden />} onClick={a.cancel}>
            {t('Feedback.AsyncButton.Cancel.Action')}
          </Btn>
        </>
      ) : (
        <Btn
          tone={tone}
          icon={a.status === 'success' ? <Check className="size-4" aria-hidden /> : icon}
          onClick={go}
        >
          {a.status === 'success' ? (doneLabel ?? t('Feedback.AsyncButton.Done')) : children}
        </Btn>
      )}
      <span role="status" aria-live="polite" className={`text-sm ${muted}`}>
        {a.status === 'cancelled' && t('Feedback.AsyncButton.Cancelled')}
        {a.status === 'error' && (
          <span className="inline-flex items-center gap-2 text-[var(--ap-danger)]">
            {describe(a, t('Feedback.AsyncButton.Failed'))}
            <Btn icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => void a.retry()}>
              {t('Feedback.AsyncButton.Retry.Action')}
            </Btn>
          </span>
        )}
      </span>
    </span>
  );
}

function describe(s: AsyncState<unknown>, failed: string): string {
  return s.error?.message || failed;
}
