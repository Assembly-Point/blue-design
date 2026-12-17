import { Check, ClipboardCopy, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useFeedbackT } from './catalog';
import { buildErrorReport, type ErrorContext } from './errorReport';
import { Btn, LevelIcon, levelColor, muted } from './ui';

/** Error with a one-click "Copy for AI" that copies error, route, build and user agent. */
export function ErrorBlock({
  error,
  title: titleProp,
  context,
  onRetry,
}: {
  error: unknown;
  title?: string;
  context?: ErrorContext;
  onRetry?: () => void;
}) {
  const t = useFeedbackT();
  const title = titleProp ?? t('somethingWrong');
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
          {copied === 'ok' ? t('copied2') : t('copyForAi')}
        </Btn>
        {onRetry && (
          <Btn icon={<RotateCcw className="size-4" aria-hidden />} onClick={onRetry}>
            {t('tryAgain')}
          </Btn>
        )}
        <span aria-live="polite" className={`text-xs ${muted}`}>
          {copied === 'failed' && t('couldNotCopy')}
        </span>
      </div>
    </div>
  );
}
