/**
 * nav.tsx: the single list of wiki pages that drives the top navigation, the side panel and the 404 guesses.
 *
 * Where it lives: apps/site/src. Read by Layout (menus), NotFound (guesses) and the command palette.
 * Problem: the same pages appear in several menus. If each menu kept its own list, they would drift
 * apart and some pages would go missing from one of them.
 * What it does: NAV is the flat list of pages with their labels and paths. navTree builds the side
 * panel from that same list: Components (small things), Screens (big demos), Docs (wiki and guides,
 * kept apart) and Project (the rest). Every section starts folded.
 * Gotcha: add a page to NAV, not to a menu. Every menu then picks it up, including the 404 page.
 * Section ids are listed in router.tsx (SECTION_IDS): add a new top section there too.
 */
import type { SidePanelNode } from '@blue-design/ui';
import {
  Activity,
  BookOpen,
  Circle,
  Code2,
  FlaskConical,
  FolderTree,
  History as HistoryIcon,
  Info,
  LayoutTemplate,
  ListChecks,
  Mic,
  Monitor,
  Newspaper,
  Palette,
  Scale,
  Settings,
  Sparkles,
  Square,
  Users,
  Volume2,
  Zap,
} from 'lucide-react';
import { DEMO_PAGES, demoHref } from './demoPages';
import { type Lang, topicPath, WIKI_TOPICS } from './docTopics';

export const NAV = [
  { to: '/elements', key: 'Site.Page.Elements.Title', Icon: Circle },
  { to: '/components', key: 'Site.Page.Components.Title', Icon: Square },
  { to: '/particles', key: 'Site.Page.Particles.Title', Icon: Sparkles },
  { to: '/audio', key: 'Site.Page.Audio.Title', Icon: Volume2 },
  { to: '/audio/microphone', key: 'Site.Page.Microphone.Title', Icon: Mic },
  { to: '/urls', key: 'Site.Page.Urls.Title', Icon: FolderTree },
  { to: '/comparisons', key: 'Site.Page.Comparisons.Title', Icon: Scale },
  { to: '/roadmap', key: 'Site.Page.Roadmap.Title', Icon: ListChecks },
  { to: '/status', key: 'Site.Page.Status.Title', Icon: Activity },
  { to: '/history', key: 'Site.Page.History.Title', Icon: HistoryIcon },
  { to: '/wiki', key: 'Site.Page.Wiki.Title', Icon: BookOpen },
  { to: '/docs', key: 'Site.Page.Docs.Title', Icon: Code2 },
  { to: '/blog', key: 'Site.Page.Blog.Title', Icon: Newspaper },
  { to: '/about', key: 'Site.Page.About.Title', Icon: Info },
] as const;

/** The translated label of a page. Keys live in the site catalog (apps/site/src/i18n.ts). */
export const navLabel = (t: (key: never) => string, n: (typeof NAV)[number]): string =>
  (t as unknown as (key: string) => string)(n.key);

const leaf = (t: (key: string) => string, to: (typeof NAV)[number]['to']): SidePanelNode => {
  const n = NAV.find((x) => x.to === to) as (typeof NAV)[number];
  return {
    id: n.to,
    label: navLabel(t, n),
    href: n.to,
    icon: <n.Icon className="size-4 shrink-0" aria-hidden />,
  };
};

/** The side panel: four sections over the same pages as NAV, plus the demo pages. */
export function navTree(t: (key: never) => string, lang: Lang = 'en'): SidePanelNode[] {
  const tr = t as unknown as (key: string) => string;
  const leafT = (to: (typeof NAV)[number]['to']) => leaf(tr, to);
  /** A page that is not in NAV (settings, credits, tests): same shape as a NAV leaf. */
  const page = (to: string, label: string, Icon: typeof Circle): SidePanelNode => ({
    id: to,
    label,
    href: to,
    icon: <Icon className="size-4 shrink-0" aria-hidden />,
  });
  const folder = (
    id: string,
    label: string,
    Icon: typeof Circle,
    children: SidePanelNode[],
  ): SidePanelNode => ({
    id,
    label,
    children,
    href: `/section/${id}`,
    icon: <Icon className="size-4 shrink-0" aria-hidden />,
  });
  return [
    // Small things: the elements and components a builder reaches for.
    folder('components', tr('Site.Nav.Components.Label'), Square, [
      leafT('/elements'),
      leafT('/components'),
      leafT('/particles'),
      folder('audio', tr('Site.Page.Audio.Title'), Volume2, [
        leafT('/audio'),
        leafT('/audio/microphone'),
      ]),
    ]),
    // Big demos: each one is a whole screen of the framework working together.
    folder('screens', tr('Site.Nav.Screens.Label'), Monitor, [
      // A separate app: the side panel links it with a plain anchor (see Layout renderLink).
      page('/design/builder/', tr('Site.Nav.Builder.Label'), LayoutTemplate),
      ...DEMO_PAGES.filter((p) => p.slug).map((p) => ({
        id: `demo:${p.slug}`,
        label: tr(p.key),
        href: demoHref(p),
        icon: <p.Icon className="size-4 shrink-0" aria-hidden />,
      })),
    ]),
    // Documentation, kept apart from the demos: the wiki explains how things work and how to use them.
    folder('docs', tr('Site.Nav.Docs.Label'), BookOpen, [
      {
        // Wiki keeps its own page (href) and unfolds into one entry per wiki topic.
        ...leafT('/wiki'),
        children: WIKI_TOPICS.map((topic) => ({
          id: `/${topicPath(topic)}`,
          label: topic.title[lang],
          href: `/${topicPath(topic)}`,
          icon: <BookOpen className="size-4 shrink-0" aria-hidden />,
        })),
      },
      leafT('/docs'),
      leafT('/blog'),
    ]),
    // The project around the framework: status, planning, references and settings.
    folder('project', tr('Site.Nav.Project.Label'), ListChecks, [
      leafT('/roadmap'),
      leafT('/status'),
      leafT('/history'),
      leafT('/urls'),
      leafT('/comparisons'),
      page('/tests', tr('Site.Palette.Tests.Title'), FlaskConical),
      page('/automations', tr('Site.Palette.Automations.Title'), Zap),
      {
        ...folder('about', tr('Site.Page.About.Title'), Info, [
          page('/about/credits', tr('Site.Palette.Credits.Title'), Users),
          page('/about/brand', tr('Site.Palette.Brand.Title'), Palette),
          page('/about/licenses', tr('Site.Palette.Licenses.Title'), Scale),
        ]),
        href: '/about',
      },
      folder('settings', tr('Site.Nav.Settings.Label'), Settings, [
        page('/settings/appearance', tr('Site.Palette.Appearance.Title'), Palette),
        page('/settings/audio', tr('Site.Palette.Audio.Title'), Volume2),
      ]),
    ]),
  ];
}
