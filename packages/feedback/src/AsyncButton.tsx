import { Check, Loader2, RotateCcw, Save, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AsyncState } from './async';
import { useAsync } from './hooks';
import { Btn, muted } from './ui';

/** Idle, pending (with Cancel), success, and error (with Retry) in one place. Aborts on unmount. */
export function AsyncButton<T>({
  action,
  children,
  icon = <Save className="size-4" aria-hidden />,
  doneLabel = 'Done',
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
            icon={<Loader2 className="size-4 animate-spin" aria-hidden />}
          >
            Working
          </Btn>
          <Btn icon={<X className="size-4" aria-hidden />} onClick={a.cancel}>
            Cancel
          </Btn>
        </>
      ) : (
        <Btn
          tone={tone}
          icon={a.status === 'success' ? <Check className="size-4" aria-hidden /> : icon}
          onClick={go}
        >
          {a.status === 'success' ? doneLabel : children}
        </Btn>
      )}
      <span role="status" aria-live="polite" className={`text-sm ${muted}`}>
        {a.status === 'cancelled' && 'Cancelled'}
        {a.status === 'error' && (
          <span className="inline-flex items-center gap-2 text-[var(--ap-danger,#b91c1c)]">
            {describe(a)}
            <Btn icon={<RotateCcw className="size-4" aria-hidden />} onClick={() => void a.retry()}>
              Retry
            </Btn>
          </span>
        )}
      </span>
    </span>
  );
}

function describe(s: AsyncState<unknown>): string {
  return s.error?.message || 'Failed';
}
