/**
 * nav.tsx: the single list of wiki pages that drives the top navigation, the side panel and the 404 guesses.
 *
 * Where it lives: apps/site/src. Read by Layout (menus), NotFound (guesses) and the command palette.
 * Problem: the same pages appear in several menus. If each menu kept its own list, they would drift
 * apart and some pages would go missing from one of them.
 * What it does: NAV is the flat list of pages with their labels and paths. navTree builds the nested
 * sections and sub-sections for the side panel from that same list, translating each label.
 * Gotcha: add a page to NAV, not to a menu. Every menu then picks it up, including the 404 page.
 */
import type { SidePanelNode } from '@blue-design/ui';
import {
  Activity,
  BookOpen,
  Circle,
  Code2,
  FlaskConical,
  FolderTree,
  Heart,
  History as HistoryIcon,
  Info,
  LayoutTemplate,
  ListChecks,
  Mic,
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

/** The side panel: sections and sub sections over the same pages as NAV. */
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
    folder('design', tr('Site.Nav.Design.Label'), Sparkles, [
      folder('layers', tr('Site.Nav.Layers.Label'), Heart, [
        leafT('/elements'),
        leafT('/components'),
      ]),
      leafT('/particles'),
      folder('audio', tr('Site.Page.Audio.Title'), Volume2, [
        leafT('/audio'),
        leafT('/audio/microphone'),
      ]),
      // A separate app: the side panel links it with a plain anchor (see Layout renderLink).
      page('/design/builder/', tr('Site.Nav.Builder.Label'), LayoutTemplate),
    ]),
    folder('reference', tr('Site.Nav.Reference.Label'), FolderTree, [
      leafT('/urls'),
      leafT('/comparisons'),
    ]),
    folder('project', tr('Site.Nav.Project.Label'), ListChecks, [
      leafT('/roadmap'),
      leafT('/status'),
      leafT('/history'),
      page('/tests', tr('Site.Palette.Tests.Title'), FlaskConical),
      page('/automations', tr('Site.Palette.Automations.Title'), Zap),
    ]),
    folder('help', tr('Site.Nav.Help.Label'), BookOpen, [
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
    {
      ...folder(
        'demo',
        tr('Site.Demo.Label'),
        FlaskConical,
        DEMO_PAGES.filter((p) => p.slug).map((p) => ({
          id: `demo:${p.slug || 'components'}`,
          label: tr(p.key),
          href: demoHref(p),
          icon: <p.Icon className="size-4 shrink-0" aria-hidden />,
        })),
      ),
      href: '/demo',
    },
  ];
}
