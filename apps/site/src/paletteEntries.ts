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
import {
  BookOpen,
  FlaskConical,
  Info,
  LayoutDashboard,
  type LucideIcon,
  Newspaper,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { DEMO_PAGES } from './demoPages';
import { type NavItemKey, navText } from './navItems.i18n';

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
  {
    to: '/settings/appearance',
    label: 'Site.Palette.Appearance.Title',
    keywords: 'Site.Palette.Appearance.Keywords',
    icon: Settings,
  },
  {
    to: '/settings/audio',
    label: 'Site.Palette.Audio.Title',
    keywords: 'Site.Palette.Audio.Keywords',
    icon: Settings,
  },
  {
    to: '/settings/experimental',
    label: 'Site.Palette.Labs.Title',
    keywords: 'Site.Palette.Labs.Keywords',
    icon: Settings,
  },
  {
    to: '/settings/onboarding',
    label: 'Site.Palette.Onboarding.Title',
    keywords: 'Site.Palette.Onboarding.Keywords',
    icon: Settings,
  },
  {
    to: '/about/developer',
    label: 'Site.Palette.Developer.Title',
    keywords: 'Site.Palette.Developer.Keywords',
    icon: Info,
  },
  {
    to: '/about',
    label: 'Site.Palette.About.Title',
    keywords: 'Site.Palette.About.Keywords',
    icon: Info,
  },
  {
    to: '/about/credits',
    label: 'Site.Palette.Credits.Title',
    keywords: 'Site.Palette.Credits.Keywords',
    icon: Info,
  },
  {
    to: '/about/brand',
    label: 'Site.Palette.Brand.Title',
    keywords: 'Site.Palette.Brand.Keywords',
    icon: Info,
  },
  {
    to: '/about/licenses',
    label: 'Site.Palette.Licenses.Title',
    keywords: 'Site.Palette.Licenses.Keywords',
    icon: Info,
  },
  {
    to: '/privacy',
    label: 'Site.Palette.Privacy.Title',
    keywords: 'Site.Palette.Privacy.Keywords',
    icon: ShieldCheck,
  },
  {
    to: '/tests',
    label: 'Site.Palette.Tests.Title',
    keywords: 'Site.Palette.Tests.Keywords',
    icon: FlaskConical,
  },
  {
    to: '/blog',
    label: 'Site.Palette.Blog.Title',
    keywords: 'Site.Palette.Blog.Keywords',
    icon: Newspaper,
  },
  {
    to: '/wiki',
    label: 'Site.Palette.Wiki.Title',
    keywords: 'Site.Palette.Wiki.Keywords',
    icon: BookOpen,
  },
  {
    to: '/docs',
    label: 'Site.Palette.Docs.Title',
    keywords: 'Site.Palette.Docs.Keywords',
    icon: BookOpen,
  },
];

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

const words = (text: string): string[] =>
  text
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

/** The farm pages (dashboard first), with search words in both languages so a French or English word finds them. */
export function farmEntries(lang: 'fr' | 'en'): PageEntry[] {
  const key = (k: string) => k as NavItemKey;
  return [
    {
      to: '/',
      label: navText(lang, 'Nav.Home.Label'),
      keywords: words(navText(lang, 'Nav.Home.Keywords')),
      icon: LayoutDashboard,
    },
    ...DEMO_PAGES.map((p) => ({
      to: p.to,
      label: navText(lang, p.key),
      keywords: words(navText(lang, key(p.key.replace('.Label', '.Keywords')))),
      icon: p.Icon,
    })),
  ];
}
