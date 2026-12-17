import { fuzzySearch } from '@apds/ui';

export const SECTION_IDS = [
  'appearance',
  'performance',
  'language',
  'shortcuts',
  'data',
  'experimental',
  'debug',
  'about',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const isSection = (s: string | null | undefined): s is SectionId =>
  SECTION_IDS.includes(s as SectionId);

/** Reads `?settings=<section>` (or hash-free query) from a search string. Null when closed. */
export function sectionFromSearch(search: string): SectionId | null {
  const v = new URLSearchParams(search).get('settings');
  return isSection(v) ? v : null;
}

/** Returns the new search string with the settings section set or removed; other params are kept. */
export function withSection(search: string, section: SectionId | null): string {
  const p = new URLSearchParams(search);
  if (section) p.set('settings', section);
  else p.delete('settings');
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Arrow, Home and End move between sections. Returns the next index. */
export function nextIndex(key: string, current: number, count: number): number {
  if (key === 'ArrowDown' || key === 'ArrowRight') return (current + 1) % count;
  if (key === 'ArrowUp' || key === 'ArrowLeft') return (current - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return current;
}

export interface SettingEntry {
  id: string;
  section: SectionId;
  label: string;
  /** Extra search words, any language. */
  keywords?: string;
}

/** Fuzzy search over setting labels and keywords. Empty query returns everything in order. */
export function searchSettings(index: readonly SettingEntry[], query: string): SettingEntry[] {
  if (!query.trim()) return [...index];
  return fuzzySearch(index, query, (e) => `${e.label} ${e.keywords ?? ''}`).map((r) => r.item);
}
