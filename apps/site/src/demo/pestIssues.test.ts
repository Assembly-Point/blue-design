import { describe, expect, it } from 'vitest';
import { FIELDS } from '../farm/domain';
import { advance, filterIssues, PEST_ISSUES, pestOf, sortIssues } from './pestIssues';

describe('pest tracker', () => {
  it('points every ticket at a known pest and a known field', () => {
    for (const i of PEST_ISSUES) {
      expect(pestOf(i)).toBeDefined();
      expect(FIELDS.some((f) => f.id === i.fieldId)).toBe(true);
    }
  });

  it('moves a ticket one step and stops at resolved', () => {
    expect(advance('reported')).toBe('treating');
    expect(advance('treating')).toBe('resolved');
    expect(advance('resolved')).toBe('resolved');
  });

  it('lists the worst open ticket first and the resolved ones last', () => {
    const sorted = sortIssues(PEST_ISSUES);
    expect(sorted[0] && pestOf(sorted[0])?.severity).toBe('high');
    const lastOpen = sorted.map((i) => i.status).lastIndexOf('treating');
    const firstResolved = sorted.findIndex((i) => i.status === 'resolved');
    expect(firstResolved).toBeGreaterThan(lastOpen);
  });

  it('filters by status and by pest name in the chosen language, ignoring accents', () => {
    expect(filterIssues(PEST_ISSUES, 'resolved', '', 'en').map((i) => i.id)).toEqual([
      'PST-105',
      'PST-107',
    ]);
    expect(filterIssues(PEST_ISSUES, 'all', 'etourneaux', 'fr').map((i) => i.id)).toEqual([
      'PST-104',
      'PST-105',
    ]);
    expect(filterIssues(PEST_ISSUES, 'all', 'starlings', 'fr')).toEqual([]);
    expect(filterIssues(PEST_ISSUES, 'reported', 'pointe nord', 'en').map((i) => i.id)).toEqual([
      'PST-103',
    ]);
  });
});
