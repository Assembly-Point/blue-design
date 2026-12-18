/**
 * settings-nav.ts: the rules of the Settings window's navigation and search, with no React.
 *
 * Context: the Settings window (Settings.tsx) has a list of sections and a search box that finds
 * any setting. The section list, the URL handling and the search live here so they can be tested
 * on their own, and so every app's Settings opens and searches the same way.
 * What it implements: SECTION_IDS (the known sections, in order), sectionFromSearch and withSection
 * (read and write the section in the URL query), nextIndex (the index to move to for an arrow key,
 * wrapping at the ends), and searchSettings (ranks the settings index against a query, using the
 * shared rank function from @blue-design/commands).
 * Gotcha: sections the shell does not draw itself only appear when the app supplies their content.
 */
import { rank } from '@blue-design/commands';

export const SECTION_IDS = [
  'appearance',
  'profile',
  'performance',
  'language',
  'audio',
  'shortcuts',
  'security',
  'data',
  'experimental',
  'debug',
  'about',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Sections the shell draws itself. The others only show when the app supplies their content. */
const BUILT_IN: readonly SectionId[] = [
  'appearance',
  'performance',
  'language',
  'shortcuts',
  'data',
  'experimental',
  'debug',
  'about',
];

/** Sections to show in the nav, in SECTION_IDS order. `provided` lists sections an app filled in. */
export function availableSections(provided: readonly string[]): SectionId[] {
  return SECTION_IDS.filter((id) => BUILT_IN.includes(id) || provided.includes(id));
}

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
  return rank(index, query, (e) => `${e.label} ${e.keywords ?? ''}`).map((r) => r.item);
}
