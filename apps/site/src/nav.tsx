import type { SidePanelNode } from '@apds/ui';
import {
  Activity,
  BookOpen,
  Circle,
  Code2,
  ExternalLink,
  FolderTree,
  Heart,
  Info,
  ListChecks,
  Scale,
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
  { to: '/about', key: 'page.about', Icon: Info },
] as const;

/** The translated label of a page. Keys live in the site catalog (apps/site/src/i18n.ts). */
export const navLabel = (t: (key: string) => string, n: (typeof NAV)[number]) => t(n.key);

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
    folder('help', tr('nav.help'), BookOpen, [leafT('/wiki'), leafT('/docs'), leafT('/about')]),
    {
      id: 'demo',
      label: tr('demo.label'),
      href: '/design/demo/',
      icon: <ExternalLink className="size-4 shrink-0" aria-hidden />,
    },
  ];
}
