import { Activity, Circle, Heart, ListChecks, Square, Triangle } from 'lucide-react';

export const NAV = [
  { to: '/philosophy', label: 'Philosophy', Icon: Heart },
  { to: '/elements', label: 'Elements', Icon: Circle },
  { to: '/components', label: 'Components', Icon: Square },
  { to: '/systems', label: 'Systems', Icon: Triangle },
  { to: '/roadmap', label: 'Roadmap', Icon: ListChecks },
  { to: '/status', label: 'Status', Icon: Activity },
] as const;
