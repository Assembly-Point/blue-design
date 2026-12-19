/**
 * verdict-model.ts: the pure rules behind the verdict card and its issue list.
 *
 * Where it lives: packages/data/src/verdict. VerdictPanel.tsx draws it. It came from Folding's Check tab
 * (panels-validation.ts): a verdict (valid or not), then the issues, worst first, each one clickable to
 * highlight the parts it names.
 * What it gives you: summarizeVerdict (counts and the verdict level), sortIssues (errors, then warnings, then info),
 * toggleFocus (selecting the focused issue again clears it) and fixableIds.
 * Gotcha: info items never make the verdict worse, a card with only notes is still ok.
 */

export type IssueSeverity = 'error' | 'warning' | 'info';

export interface VerdictIssue {
  id: string;
  severity: IssueSeverity;
  /** The sentence the person reads, already translated. */
  text: string;
  /** Ids of the parts the issue names, so the app can highlight them while the issue is selected. */
  refs?: string[];
  /** True when the app can repair it with one action. */
  fixable?: boolean;
}

export interface VerdictSummary {
  errors: number;
  warnings: number;
  infos: number;
  /** bad: at least one error. caution: warnings only. ok: nothing to fix. */
  level: 'ok' | 'caution' | 'bad';
}

const RANK: Record<IssueSeverity, number> = { error: 0, warning: 1, info: 2 };

export function summarizeVerdict(issues: readonly VerdictIssue[]): VerdictSummary {
  const count = (s: IssueSeverity) => issues.filter((i) => i.severity === s).length;
  const errors = count('error');
  const warnings = count('warning');
  return {
    errors,
    warnings,
    infos: count('info'),
    level: errors > 0 ? 'bad' : warnings > 0 ? 'caution' : 'ok',
  };
}

/** Worst first. The order inside one severity is kept. */
export function sortIssues(issues: readonly VerdictIssue[]): VerdictIssue[] {
  return issues
    .map((issue, index) => ({ issue, index }))
    .sort((a, b) => RANK[a.issue.severity] - RANK[b.issue.severity] || a.index - b.index)
    .map((x) => x.issue);
}

/** The next focused issue: clicking the focused one again clears the focus. */
export function toggleFocus(current: string | null, id: string): string | null {
  return current === id ? null : id;
}

/** The issues "Fix all" repairs: errors and warnings that have a fix. Notes are left alone. */
export function fixableIds(issues: readonly VerdictIssue[]): string[] {
  return issues.filter((i) => i.fixable && i.severity !== 'info').map((i) => i.id);
}
