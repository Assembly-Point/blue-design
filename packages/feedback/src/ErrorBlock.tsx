import { Check, ClipboardCopy, RotateCcw } from 'lucide-react';
import { useCopy } from '@apds/ui';
import { buildErrorReport, type ErrorContext } from './errorReport';
import { Btn, LevelIcon, levelColor, muted } from './ui';

/** Error with a one-click "Copy for AI" that copies error, route, build and user agent. */
export function ErrorBlock({
  error,
  title = 'Something went wrong',
  context,
  onRetry,
}: {
  error: unknown;
  title?: string;
  context?: ErrorContext;
  onRetry?: () => void;
}) {
  const { copy: copyText, state } = useCopy(2500);
  const message = error instanceof Error ? error.message : String(error);
  const copy = () => copyText(buildErrorReport(error, context));
  return (
    <div
      role="alert"
      className="rounded-lg border bg-[var(--ap-surface)] p-4 text-[var(--ap-text)]"
      style={{ borderColor: levelColor.error }}
    >
      <div className="flex items-start gap-3">
        <LevelIcon level="error" className="mt-0.5 size-5" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className={`mt-1 text-sm break-words ${muted}`}>{message}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn
          icon={
            state === 'copied' ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <ClipboardCopy className="size-4" aria-hidden />
            )
          }
          onClick={copy}
        >
          {state === 'copied' ? 'Copied' : 'Copy for AI'}
        </Btn>
        {onRetry && (
          <Btn icon={<RotateCcw className="size-4" aria-hidden />} onClick={onRetry}>
            Try again
          </Btn>
        )}
        <span aria-live="polite" className={`text-xs ${muted}`}>
          {state === 'failed' && 'Could not copy. Select the text and copy it by hand.'}
        </span>
      </div>
    </div>
  );
}
