/**
 * pestIssues.ts: the pests and diseases tracker of Ferme Bleuet, as tickets with a severity, a field and a status.
 *
 * Where it lives: apps/site/src/demo, read by IssuesDemo.tsx.
 * Problem: the issue list showed software tickets. On the farm an issue is a sighting: a pest seen in a field.
 * What it does: turns PESTS (the pests and their severity) into seven sightings with a field, a status
 * (reported, treating, resolved) and a note, sorted so the worst open sighting comes first, and moves a ticket
 * one step forward when the grower presses its status.
 * Gotcha: sample data only. A resolved ticket never goes back to reported by pressing the status.
 */
import { FIELDS, PESTS, type Text } from '../farm/domain';

export type PestStatus = 'reported' | 'treating' | 'resolved';
export const PEST_STATUSES: readonly PestStatus[] = ['reported', 'treating', 'resolved'];
export type Severity = (typeof PESTS)[number]['severity'];

export interface PestIssue {
  id: string;
  pestId: (typeof PESTS)[number]['id'];
  fieldId: string;
  status: PestStatus;
  note: Text;
}

const T = (fr: string, en: string): Text => ({ fr, en });

export const PEST_ISSUES: PestIssue[] = [
  {
    id: 'PST-101',
    pestId: 'spotted-wing',
    fieldId: 'f2',
    status: 'treating',
    note: T('14 mouches dans les pièges cette semaine', '14 flies in the traps this week'),
  },
  {
    id: 'PST-102',
    pestId: 'spotted-wing',
    fieldId: 'f4',
    status: 'reported',
    note: T('Premières larves dans les fruits mûrs', 'First larvae in ripe fruit'),
  },
  {
    id: 'PST-103',
    pestId: 'mummy-berry',
    fieldId: 'f5',
    status: 'reported',
    note: T('Fruits ratatinés sur trois buissons', 'Shrivelled fruit on three bushes'),
  },
  {
    id: 'PST-104',
    pestId: 'starlings',
    fieldId: 'f3',
    status: 'treating',
    note: T('Filets à rehausser côté lac', 'Nets to raise on the lake side'),
  },
  {
    id: 'PST-105',
    pestId: 'starlings',
    fieldId: 'f2',
    status: 'resolved',
    note: T('Filets installés, volée partie', 'Nets hung, the flock moved on'),
  },
  {
    id: 'PST-106',
    pestId: 'maggot',
    fieldId: 'f1',
    status: 'reported',
    note: T('Quelques baies piquées, rien d’alarmant', 'A few stung berries, nothing alarming'),
  },
  {
    id: 'PST-107',
    pestId: 'mummy-berry',
    fieldId: 'f1',
    status: 'resolved',
    note: T('Taille d’assainissement terminée', 'Sanitation pruning done'),
  },
];

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export const pestOf = (issue: PestIssue) => PESTS.find((p) => p.id === issue.pestId);
export const fieldNameOf = (issue: PestIssue): string =>
  FIELDS.find((f) => f.id === issue.fieldId)?.name ?? issue.fieldId;

/** The next status of a ticket, or the same one when it is already resolved. */
export function advance(status: PestStatus): PestStatus {
  const i = PEST_STATUSES.indexOf(status);
  return PEST_STATUSES[Math.min(PEST_STATUSES.length - 1, i + 1)] ?? status;
}

/** Open tickets first (worst severity first), resolved tickets last. Stable inside a group. */
export function sortIssues(issues: readonly PestIssue[]): PestIssue[] {
  const score = (i: PestIssue) =>
    (i.status === 'resolved' ? 10 : 0) + RANK[pestOf(i)?.severity ?? 'low'];
  return [...issues].sort((a, b) => score(a) - score(b));
}

/** Filters by status and by a search over the pest name (both languages), the field and the note. */
export function filterIssues(
  issues: readonly PestIssue[],
  status: PestStatus | 'all',
  query: string,
  lang: 'fr' | 'en',
): PestIssue[] {
  const q = query.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  return issues.filter((i) => {
    if (status !== 'all' && i.status !== status) return false;
    if (!q) return true;
    const hay = `${i.id} ${pestOf(i)?.name[lang] ?? ''} ${fieldNameOf(i)} ${i.note[lang]}`
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
    return hay.includes(q);
  });
}
