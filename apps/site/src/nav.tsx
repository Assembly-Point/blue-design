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
  { to: '/philosophy', label: 'Philosophy', Icon: Heart },
  { to: '/elements', label: 'Elements', Icon: Circle },
  { to: '/components', label: 'Components', Icon: Square },
  { to: '/systems', label: 'Systems', Icon: Triangle },
  { to: '/magic', label: 'Magic', Icon: Sparkles },
  { to: '/audio', label: 'Audio', Icon: Volume2 },
  { to: '/urls', label: 'URL structure', Icon: FolderTree },
  { to: '/comparisons', label: 'Comparisons', Icon: Scale },
  { to: '/roadmap', label: 'Roadmap', Icon: ListChecks },
  { to: '/status', label: 'Status', Icon: Activity },
  { to: '/wiki', label: 'Wiki', Icon: BookOpen },
  { to: '/docs', label: 'Developer docs', Icon: Code2 },
  { to: '/about', label: 'About', Icon: Info },
] as const;

const leaf = (to: (typeof NAV)[number]['to']): SidePanelNode => {
  const n = NAV.find((x) => x.to === to) as (typeof NAV)[number];
  return {
    id: n.to,
    label: n.label,
    href: n.to,
    icon: <n.Icon className="size-4 shrink-0" aria-hidden />,
  };
};

/** The side panel: sections and sub sections over the same pages as NAV. */
export function navTree(t: (key: never) => string): SidePanelNode[] {
  const tr = t as unknown as (key: string) => string;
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
        leaf('/philosophy'),
        leaf('/elements'),
        leaf('/components'),
        leaf('/systems'),
      ]),
      leaf('/magic'),
      leaf('/audio'),
    ]),
    folder('reference', tr('nav.reference'), FolderTree, [leaf('/urls'), leaf('/comparisons')]),
    folder('project', tr('nav.project'), ListChecks, [leaf('/roadmap'), leaf('/status')]),
    folder('help', tr('nav.help'), BookOpen, [
      leaf('/wiki'),
      leaf('/docs'),
      leaf('/about'),
    ]),
    {
      id: 'demo',
      label: tr('demo.label'),
      href: '/design/demo/',
      icon: <ExternalLink className="size-4 shrink-0" aria-hidden />,
    },
  ];
}
