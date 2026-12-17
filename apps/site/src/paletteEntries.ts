/**
 * paletteEntries.ts: the wiki pages and settings that Ctrl+K can find, beyond the side panel.
 *
 * Context: the palette searched only the main pages, so a settings page or the credits could not
 * be reached from it. This list adds them, with French and English keywords so a search in either
 * language finds the page ("thème" finds Apparence, "licence" finds Licences).
 * What it implements: pageEntries(t), which returns one entry per route not already in NAV: the
 * label, the keywords and the icon. Layout turns each entry into a palette item.
 * Gotcha: every route here must exist in router.tsx, and every label key must exist in both
 * languages in i18n.ts. A route added to the router should be added here too.
 */
import { BookOpen, FlaskConical, Info, type LucideIcon, Newspaper, Settings } from 'lucide-react';

export interface PageEntry {
  to: string;
  label: string;
  keywords: string[];
  icon: LucideIcon;
}

interface Def {
  to: string;
  label: string;
  keywords: string;
  icon: LucideIcon;
}

const DEFS: Def[] = [
  { to: '/settings/appearance', label: 'palette.appearance', keywords: 'palette.appearance.kw', icon: Settings },
  { to: '/settings/audio', label: 'palette.audio', keywords: 'palette.audio.kw', icon: Settings },
  { to: '/about', label: 'palette.about', keywords: 'palette.about.kw', icon: Info },
  { to: '/about/credits', label: 'palette.credits', keywords: 'palette.credits.kw', icon: Info },
  { to: '/about/brand', label: 'palette.brand', keywords: 'palette.brand.kw', icon: Info },
  { to: '/about/licenses', label: 'palette.licenses', keywords: 'palette.licenses.kw', icon: Info },
  { to: '/tests', label: 'palette.tests', keywords: 'palette.tests.kw', icon: FlaskConical },
  { to: '/blog', label: 'palette.blog', keywords: 'palette.blog.kw', icon: Newspaper },
  { to: '/wiki', label: 'palette.wiki', keywords: 'palette.wiki.kw', icon: BookOpen },
  { to: '/docs', label: 'palette.docs', keywords: 'palette.docs.kw', icon: BookOpen },
];

/** Every key the entries use. Keeps the translation call typed. */
export const PAGE_ENTRY_KEYS = DEFS.flatMap((d) => [d.label, d.keywords]);

/** Builds the entries. `t` translates a key from i18n.ts; keyword strings are comma separated. */
export function pageEntries(t: (key: never) => string): PageEntry[] {
  const tr = t as unknown as (key: string) => string;
  return DEFS.map((d) => ({
    to: d.to,
    label: tr(d.label),
    keywords: tr(d.keywords)
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean),
    icon: d.icon,
  }));
}
