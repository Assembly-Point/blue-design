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
import type { SidePanelNode } from '@apds/ui';
import {
  Activity,
  BookOpen,
  Box,
  CalendarRange,
  Circle,
  Code2,
  FileText,
  FlaskConical,
  FolderTree,
  GitBranch,
  Heart,
  Info,
  ListChecks,
  ListTodo,
  Mail,
  Newspaper,
  Scale,
  Settings,
  Shapes,
  Sheet,
  Sparkles,
  Square,
  Triangle,
  Volume2,
} from 'lucide-react';

export const NAV = [
  { to: '/philosophy', key: 'Site.Page.Philosophy.Title', Icon: Heart },
  { to: '/elements', key: 'Site.Page.Elements.Title', Icon: Circle },
  { to: '/components', key: 'Site.Page.Components.Title', Icon: Square },
  { to: '/systems', key: 'Site.Page.Systems.Title', Icon: Triangle },
  { to: '/magic', key: 'Site.Page.Magic.Title', Icon: Sparkles },
  { to: '/audio', key: 'Site.Page.Audio.Title', Icon: Volume2 },
  { to: '/urls', key: 'Site.Page.Urls.Title', Icon: FolderTree },
  { to: '/comparisons', key: 'Site.Page.Comparisons.Title', Icon: Scale },
  { to: '/roadmap', key: 'Site.Page.Roadmap.Title', Icon: ListChecks },
  { to: '/status', key: 'Site.Page.Status.Title', Icon: Activity },
  { to: '/wiki', key: 'Site.Page.Wiki.Title', Icon: BookOpen },
  { to: '/docs', key: 'Site.Page.Docs.Title', Icon: Code2 },
  { to: '/blog', key: 'Site.Page.Blog.Title', Icon: Newspaper },
  { to: '/about', key: 'Site.Page.About.Title', Icon: Info },
] as const;

/** The live demos, one per page under /demo: they share the layout, search and theme with the docs. */
export const DEMOS = [
  { to: '/demo', key: 'Site.Demo.Showcase.Label', Icon: Shapes },
  { to: '/demo/sync', key: 'Site.Demo.Sync.Label', Icon: ListChecks },
  { to: '/demo/assistant', key: 'Site.Demo.Assistant.Label', Icon: Sparkles },
  { to: '/demo/audio', key: 'Site.Demo.Audio.Label', Icon: Volume2 },
  { to: '/demo/data', key: 'Site.Demo.Data.Label', Icon: CalendarRange },
  { to: '/demo/issues', key: 'Site.Demo.Issues.Label', Icon: ListTodo },
  { to: '/demo/github', key: 'Site.Demo.Github.Label', Icon: GitBranch },
  { to: '/demo/gmail', key: 'Site.Demo.Gmail.Label', Icon: Mail },
  { to: '/demo/sheets', key: 'Site.Demo.Sheets.Label', Icon: Sheet },
  { to: '/demo/docs', key: 'Site.Demo.Docs.Label', Icon: FileText },
  { to: '/demo/3d', key: 'Site.Demo.ThreeD.Label', Icon: Box },
  { to: '/demo/settings', key: 'Site.Demo.Settings.Label', Icon: Settings },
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
export function navTree(t: (key: never) => string): SidePanelNode[] {
  const tr = t as unknown as (key: string) => string;
  const leafT = (to: (typeof NAV)[number]['to']) => leaf(tr, to);
  const folder = (
    id: string,
    label: string,
    Icon: typeof Circle,
    children: SidePanelNode[],
  ): SidePanelNode => ({
    id,
    label,
    children,
    icon: <Icon className="size-4 shrink-0" aria-hidden />,
  });
  return [
    folder('design', tr('Site.Nav.Design.Label'), Sparkles, [
      folder('layers', tr('Site.Nav.Layers.Label'), Heart, [
        leafT('/philosophy'),
        leafT('/elements'),
        leafT('/components'),
        leafT('/systems'),
      ]),
      leafT('/magic'),
      leafT('/audio'),
    ]),
    folder('reference', tr('Site.Nav.Reference.Label'), FolderTree, [
      leafT('/urls'),
      leafT('/comparisons'),
    ]),
    folder('project', tr('Site.Nav.Project.Label'), ListChecks, [
      leafT('/roadmap'),
      leafT('/status'),
    ]),
    folder('help', tr('Site.Nav.Help.Label'), BookOpen, [
      leafT('/wiki'),
      leafT('/docs'),
      leafT('/blog'),
      leafT('/about'),
    ]),
    folder(
      'demo',
      tr('Site.Demo.Label'),
      FlaskConical,
      DEMOS.map((d) => ({
        id: d.to,
        label: tr(d.key),
        href: d.to,
        icon: <d.Icon className="size-4 shrink-0" aria-hidden />,
      })),
    ),
  ];
}
