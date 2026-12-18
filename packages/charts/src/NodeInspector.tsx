import { useT } from './catalog';
import type { GNode, ValidationIssue } from './graphModel';
import { issueLabelKey, type NodeRunStatus, statusColor, statusLabelKey } from './nodeStatus';
import { refusalText } from './nodeStyle';

/**
 * Side panel for the selected node: its name, run state and the validator problems on it
 * (the caller passes only the issues that touch this node).
 * Gotcha: the status is text as well as colour, so it reads without colour vision.
 */
export function NodeInspector({
  node,
  issues,
  status,
}: {
  node: GNode | undefined;
  issues: ValidationIssue[];
  status?: NodeRunStatus;
}) {
  const t = useT();
  if (!node)
    return (
      <p className="m-0 p-3 text-sm text-[var(--ap-text-muted)]">
        {t('Charts.NodeEditor.Inspector.Empty')}
      </p>
    );
  return (
    <section
      className="flex flex-col gap-2 p-3 text-sm"
      aria-label={t('Charts.NodeEditor.Inspector.Title')}
    >
      <h3 className="m-0 text-base font-semibold text-[var(--ap-text)]">{node.label}</h3>
      <p className="m-0 flex items-center gap-2" style={{ color: statusColor(status) }}>
        <span
          aria-hidden="true"
          className="inline-block size-2 rounded-full"
          style={{ background: statusColor(status) }}
        />
        <span className="font-medium">{t(statusLabelKey(status))}</span>
      </p>
      {issues.length === 0 ? (
        <p className="m-0 text-[var(--ap-text-muted)]">
          {t('Charts.NodeEditor.Inspector.NoIssues')}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {issues.map((i) => (
            <li
              key={`${i.code}-${i.edge ?? ''}-${i.pin ?? ''}`}
              className="break-words"
              style={{ color: i.level === 'error' ? 'var(--ap-danger)' : 'var(--ap-warn)' }}
            >
              {i.level === 'error' ? '✕ ' : '! '}
              {i.params ? refusalText(i.params, t) : t(issueLabelKey(i.code))}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
