/**
 * nodeStatus.ts: run state of a graph node and the validator issue codes, mapped to catalog keys.
 * What it implements: pure lookups used by NodeEditor and NodeInspector, so the labels are tested
 * without rendering. The colour is a token, and the label is always shown as text too.
 * Gotcha: keep the keys in step with catalog.ts (fr and en), or t() falls back to the key.
 */
import type { ChartsMsgKey } from './catalog';
import type { IssueCode } from './graphModel';

export type NodeRunStatus = 'idle' | 'running' | 'done' | 'failed';

const STATUS_KEY: Record<NodeRunStatus, ChartsMsgKey> = {
  idle: 'Charts.NodeEditor.Run.Idle',
  running: 'Charts.NodeEditor.Run.Running',
  done: 'Charts.NodeEditor.Run.Done',
  failed: 'Charts.NodeEditor.Run.Failed',
};

const ISSUE_KEY: Record<IssueCode, ChartsMsgKey> = {
  'missing-node': 'Charts.NodeEditor.Issue.MissingNode',
  'bad-pin': 'Charts.NodeEditor.Issue.BadPin',
  'type-mismatch': 'Charts.NodeEditor.Issue.TypeMismatch',
  cycle: 'Charts.NodeEditor.Issue.Cycle',
  'unwired-input': 'Charts.NodeEditor.Issue.UnwiredInput',
  'isolated-node': 'Charts.NodeEditor.Issue.Isolated',
  'stale-group-member': 'Charts.NodeEditor.Issue.StaleGroup',
};

/** Catalog key of the status label. Unknown values read as idle. */
export const statusLabelKey = (s: string | undefined): ChartsMsgKey =>
  STATUS_KEY[(s as NodeRunStatus) in STATUS_KEY ? (s as NodeRunStatus) : 'idle'];

/** Token colour of the status, so it follows skins and light or dark. */
export const statusColor = (s: string | undefined): string =>
  s === 'failed'
    ? 'var(--ap-danger)'
    : s === 'done'
      ? 'var(--ap-ok)'
      : s === 'running'
        ? 'var(--ap-accent)'
        : 'var(--ap-text-muted)';

/** Catalog key of a validator issue code. */
export const issueLabelKey = (code: IssueCode): ChartsMsgKey => ISSUE_KEY[code];
