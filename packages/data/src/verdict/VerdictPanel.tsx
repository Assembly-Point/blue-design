/**
 * VerdictPanel.tsx: a verdict card (ok, warnings, errors with counts) and a clickable list of issues.
 *
 * Where it lives: packages/data/src/verdict. It is the Check tab of an editor (Folding's Validation tab): the card
 * says at a glance whether the work is fine, the list says why.
 * What it does: each row shows a severity icon and the sentence. Selecting a row (click, Enter or Space) calls
 * onSelect(id), and selecting the selected row again calls onSelect(null), so the app can paint the parts the
 * issue names (refs) and clear them. A row with a fix shows "Fix"; "Fix all" repairs every fixable error and
 * warning. With no issues the card turns ok and an empty state replaces the list.
 * Gotcha: the panel is controlled and stores nothing: the app owns the issues, the selection and the fixes.
 */
import { Button, cn } from '@blue-design/ui';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useVerdictT } from './messages';
import {
  fixableIds,
  type IssueSeverity,
  sortIssues,
  summarizeVerdict,
  toggleFocus,
  type VerdictIssue,
} from './verdict-model';

export interface VerdictPanelProps {
  issues: VerdictIssue[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** When set, fixable rows show a Fix button. */
  onFix?: (id: string) => void;
  /** When set, a Fix all button shows while at least one error or warning is fixable. */
  onFixAll?: () => void;
  className?: string;
}

const ICON = {
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
} as const;

const TONE: Record<IssueSeverity, string> = {
  error: 'text-bad',
  warning: 'text-warn',
  info: 'text-mute',
};

export function VerdictPanel({
  issues,
  selectedId,
  onSelect,
  onFix,
  onFixAll,
  className,
}: VerdictPanelProps) {
  const t = useVerdictT();
  const sum = summarizeVerdict(issues);
  const sorted = sortIssues(issues);
  const canFixAll = onFixAll !== undefined && fixableIds(issues).length > 0;
  const HeadIcon = sum.level === 'ok' ? ShieldCheck : ShieldAlert;
  const tone = sum.level === 'ok' ? 'text-ok' : sum.level === 'bad' ? 'text-bad' : 'text-warn';
  const title =
    sum.level === 'ok'
      ? t('Data.Verdict.Ok.Title')
      : sum.level === 'bad'
        ? t('Data.Verdict.Bad.Title')
        : t('Data.Verdict.Caution.Title');
  const sevLabel = (s: IssueSeverity) =>
    s === 'error'
      ? t('Data.Verdict.Severity.Error.Label')
      : s === 'warning'
        ? t('Data.Verdict.Severity.Warning.Label')
        : t('Data.Verdict.Severity.Info.Label');

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <section
        aria-live="polite"
        className="flex flex-wrap items-center gap-3 rounded-blue-design border border-line bg-bg p-3"
      >
        <HeadIcon size={28} className={cn('shrink-0', tone)} aria-hidden />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <b className={cn('text-base', tone)}>{title}</b>
          <span className="flex flex-wrap gap-x-3 text-mute text-xs">
            {sum.errors > 0 && <span>{t('Data.Verdict.Errors.Count', { n: sum.errors })}</span>}
            {sum.warnings > 0 && (
              <span>{t('Data.Verdict.Warnings.Count', { n: sum.warnings })}</span>
            )}
            {sum.infos > 0 && <span>{t('Data.Verdict.Infos.Count', { n: sum.infos })}</span>}
          </span>
        </div>
        {canFixAll && (
          <Button variant="primary" icon={<Wrench size={16} />} onClick={onFixAll}>
            {t('Data.Verdict.FixAll.Action')}
          </Button>
        )}
      </section>

      {sorted.length === 0 ? (
        <p role="status" className="flex items-center gap-2 px-1 text-mute text-sm">
          <CheckCircle2 size={16} className="text-ok" aria-hidden />
          {t('Data.Verdict.Empty')}
        </p>
      ) : (
        <ul
          aria-label={t('Data.Verdict.List.Label')}
          className="m-0 flex list-none flex-col gap-1 p-0"
        >
          {sorted.map((issue) => {
            const Icon = ICON[issue.severity];
            const selected = issue.id === selectedId;
            return (
              <li
                key={issue.id}
                className={cn(
                  'flex items-start gap-2 rounded-blue-design-sm border px-2 py-1.5',
                  selected ? 'border-acc bg-acc/10' : 'border-line bg-bg',
                )}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(toggleFocus(selectedId, issue.id))}
                  className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-start gap-2 whitespace-normal border-0 bg-transparent p-0 text-left text-fg text-sm focus-visible:outline-2 focus-visible:outline-acc"
                >
                  <Icon
                    size={16}
                    className={cn('mt-0.5 shrink-0', TONE[issue.severity])}
                    aria-label={sevLabel(issue.severity)}
                  />
                  <span className="min-w-0 break-words">{issue.text}</span>
                </button>
                {issue.fixable && onFix && issue.severity !== 'info' && (
                  <Button
                    variant="secondary"
                    icon={<Wrench size={14} />}
                    onClick={() => onFix(issue.id)}
                  >
                    {t('Data.Verdict.Fix.Action')}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
