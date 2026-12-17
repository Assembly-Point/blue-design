/**
 * ErrorBlock.tsx: the friendly error panel shown when something breaks on screen.
 *
 * Where it lives: packages/feedback. Apps place it where a failed view or action would
 * otherwise show a blank page or a raw stack trace.
 *
 * What it gives you: a title (default "Something went wrong"), a plain message, a Retry
 * button when onRetry is given, and a "Copy for AI" button. Copy for AI builds a text report
 * with buildErrorReport (error, route, build, user agent), so a person can paste it into a
 * chat and get help quickly.
 *
 * Worth knowing: the copied report is plain text, so no secrets or form values should be
 * added to context. Pass only route and build information.
 */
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
