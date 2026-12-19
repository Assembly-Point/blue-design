/**
 * index.ts: the door of the verdict folder (the verdict card, the issue list and their pure rules).
 *
 * Where it lives: packages/data/src/verdict, re-exported by the package index.
 */
export { VerdictPanel, type VerdictPanelProps } from './VerdictPanel';
export {
  fixableIds,
  type IssueSeverity,
  sortIssues,
  summarizeVerdict,
  toggleFocus,
  type VerdictIssue,
  type VerdictSummary,
} from './verdict-model';
