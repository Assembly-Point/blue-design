import {
  Activity,
  Circle,
  FolderTree,
  Heart,
  ListChecks,
  Scale,
  Sparkles,
  Square,
  Triangle,
} from 'lucide-react';

export const NAV = [
  { to: '/philosophy', label: 'Philosophy', Icon: Heart },
  { to: '/elements', label: 'Elements', Icon: Circle },
  { to: '/components', label: 'Components', Icon: Square },
  { to: '/systems', label: 'Systems', Icon: Triangle },
  { to: '/magic', label: 'Magic', Icon: Sparkles },
  { to: '/urls', label: 'URL structure', Icon: FolderTree },
  { to: '/comparisons', label: 'Comparisons', Icon: Scale },
  { to: '/roadmap', label: 'Roadmap', Icon: ListChecks },
  { to: '/status', label: 'Status', Icon: Activity },
] as const;
