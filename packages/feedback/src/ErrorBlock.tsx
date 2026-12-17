import { Check, ClipboardCopy, RotateCcw } from 'lucide-react';
import { useState } from 'react';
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
  const [copied, setCopied] = useState<'idle' | 'ok' | 'failed'>('idle');
  const message = error instanceof Error ? error.message : String(error);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildErrorReport(error, context));
      setCopied('ok');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 2500);
  };
  return (
    <div
      role="alert"
      className="rounded-lg border bg-[var(--ap-surface,#ffffff)] p-4 text-[var(--ap-text,#18181b)]"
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
            copied === 'ok' ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <ClipboardCopy className="size-4" aria-hidden />
            )
          }
          onClick={copy}
        >
          {copied === 'ok' ? 'Copied' : 'Copy for AI'}
        </Btn>
        {onRetry && (
          <Btn icon={<RotateCcw className="size-4" aria-hidden />} onClick={onRetry}>
            Try again
          </Btn>
        )}
        <span aria-live="polite" className={`text-xs ${muted}`}>
          {copied === 'failed' && 'Could not copy. Select the text and copy it by hand.'}
        </span>
      </div>
    </div>
  );
}
