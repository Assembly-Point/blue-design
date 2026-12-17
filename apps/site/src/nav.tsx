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
  { to: '/philosophy', key: 'page.philosophy', Icon: Heart },
  { to: '/elements', key: 'page.elements', Icon: Circle },
  { to: '/components', key: 'page.components', Icon: Square },
  { to: '/systems', key: 'page.systems', Icon: Triangle },
  { to: '/magic', key: 'page.magic', Icon: Sparkles },
  { to: '/audio', key: 'page.audio', Icon: Volume2 },
  { to: '/urls', key: 'page.urls', Icon: FolderTree },
  { to: '/comparisons', key: 'page.comparisons', Icon: Scale },
  { to: '/roadmap', key: 'page.roadmap', Icon: ListChecks },
  { to: '/status', key: 'page.status', Icon: Activity },
  { to: '/wiki', key: 'page.wiki', Icon: BookOpen },
  { to: '/docs', key: 'page.docs', Icon: Code2 },
  { to: '/blog', key: 'page.blog', Icon: Newspaper },
  { to: '/about', key: 'page.about', Icon: Info },
] as const;

/** The live demos, one per page under /demo: they share the layout, search and theme with the docs. */
export const DEMOS = [
  { to: '/demo', key: 'demo.showcase', Icon: Shapes },
  { to: '/demo/sync', key: 'demo.sync', Icon: ListChecks },
  { to: '/demo/assistant', key: 'demo.assistant', Icon: Sparkles },
  { to: '/demo/audio', key: 'demo.audio', Icon: Volume2 },
  { to: '/demo/data', key: 'demo.data', Icon: CalendarRange },
  { to: '/demo/issues', key: 'demo.issues', Icon: ListTodo },
  { to: '/demo/github', key: 'demo.github', Icon: GitBranch },
  { to: '/demo/gmail', key: 'demo.gmail', Icon: Mail },
  { to: '/demo/sheets', key: 'demo.sheets', Icon: Sheet },
  { to: '/demo/docs', key: 'demo.docs', Icon: FileText },
  { to: '/demo/3d', key: 'demo.3d', Icon: Box },
  { to: '/demo/settings', key: 'demo.settings', Icon: Settings },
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
    folder('design', tr('nav.design'), Sparkles, [
      folder('layers', tr('nav.layers'), Heart, [
        leafT('/philosophy'),
        leafT('/elements'),
        leafT('/components'),
        leafT('/systems'),
      ]),
      leafT('/magic'),
      leafT('/audio'),
    ]),
    folder('reference', tr('nav.reference'), FolderTree, [leafT('/urls'), leafT('/comparisons')]),
    folder('project', tr('nav.project'), ListChecks, [leafT('/roadmap'), leafT('/status')]),
    folder('help', tr('nav.help'), BookOpen, [
      leafT('/wiki'),
      leafT('/docs'),
      leafT('/blog'),
      leafT('/about'),
    ]),
    folder(
      'demo',
      tr('demo.label'),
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
