/**
 * demoPages.ts: every farm page of the app (the former live demos), for the side panel and the command palette.
 *
 * Where it lives: apps/site/src. Read by nav.tsx (side panel), Layout.tsx (command palette) and demo/routes.tsx (redirects).
 * Problem: the live demos were reachable only under /demo with component names. Bleuet shows them as the real pages
 * of a blueberry farm tool, so each one has a farm name, a real-feeling address under /app and a section of the menu.
 * What it does: lists each page with its new path (`to`), its old path (`legacy`, kept alive by redirects), its label
 * key in navItems.i18n.ts and the menu section it sits in.
 * Gotcha: a new page needs a route in demo/routes.tsx, an entry in scripts/routes.mjs (ROUTES, and REDIRECTS for
 * the old path) and a label in navItems.i18n.ts. A test checks that the lists agree.
 */
import {
  Boxes,
  Bug,
  Cable,
  Camera,
  CloudOff,
  Crown,
  FileText,
  Gamepad2,
  GitBranch,
  Headphones,
  Image as ImageIcon,
  Images,
  KanbanSquare,
  Library,
  ListOrdered,
  Loader,
  type LucideIcon,
  Mail,
  MessageSquare,
  Settings,
  Share2,
  Sheet,
  Smartphone,
  SquareMousePointer,
  Waypoints,
} from 'lucide-react';
import type { NavItemKey } from './navItems.i18n';

export type FarmSection = 'grow' | 'harvest' | 'office' | 'play';

export interface DemoPage {
  /** New router path, under the app root: /app/orchard. */
  to: string;
  /** The old path under /demo, which redirects to `to`. Empty for the former demo front page. */
  slug: string;
  /** Label key in navItems.i18n.ts; the keywords key is the same with `.Keywords`. */
  key: NavItemKey;
  Icon: LucideIcon;
  section: FarmSection;
}

export const DEMO_PAGES: DemoPage[] = [
  { to: '/app/orchard', slug: '3d', key: 'Nav.Orchard.Label', Icon: Boxes, section: 'grow' },
  {
    to: '/app/irrigation',
    slug: 'graph',
    key: 'Nav.Irrigation.Label',
    Icon: Waypoints,
    section: 'grow',
  },
  {
    to: '/app/leaf-scanner',
    slug: 'camera',
    key: 'Nav.Scanner.Label',
    Icon: Camera,
    section: 'grow',
  },
  {
    to: '/app/new-field',
    slug: 'wizard',
    key: 'Nav.NewField.Label',
    Icon: ListOrdered,
    section: 'grow',
  },
  {
    to: '/app/operations',
    slug: '',
    key: 'Nav.Operations.Label',
    Icon: SquareMousePointer,
    section: 'grow',
  },
  {
    to: '/app/harvest',
    slug: 'progress',
    key: 'Nav.Harvest.Label',
    Icon: Loader,
    section: 'harvest',
  },
  {
    to: '/app/kitchen',
    slug: 'data',
    key: 'Nav.Kitchen.Label',
    Icon: KanbanSquare,
    section: 'harvest',
  },
  {
    to: '/app/recipes',
    slug: 'pager',
    key: 'Nav.Recipes.Label',
    Icon: Library,
    section: 'harvest',
  },
  { to: '/app/yields', slug: 'sheets', key: 'Nav.Yields.Label', Icon: Sheet, section: 'harvest' },
  {
    to: '/app/picking',
    slug: 'sync',
    key: 'Nav.Picking.Label',
    Icon: CloudOff,
    section: 'harvest',
  },
  { to: '/app/buyers', slug: 'gmail', key: 'Nav.Buyers.Label', Icon: Mail, section: 'office' },
  {
    to: '/app/planting-log',
    slug: 'github',
    key: 'Nav.PlantingLog.Label',
    Icon: GitBranch,
    section: 'office',
  },
  { to: '/app/pests', slug: 'issues', key: 'Nav.Pests.Label', Icon: Bug, section: 'office' },
  { to: '/app/journal', slug: 'docs', key: 'Nav.Journal.Label', Icon: FileText, section: 'office' },
  { to: '/app/share', slug: 'share', key: 'Nav.Share.Label', Icon: Share2, section: 'office' },
  {
    to: '/app/berry-sage',
    slug: 'assistant',
    key: 'Nav.Sage.Label',
    Icon: MessageSquare,
    section: 'office',
  },
  {
    to: '/app/profile',
    slug: 'settings',
    key: 'Nav.Profile.Label',
    Icon: Settings,
    section: 'office',
  },
  {
    to: '/app/soundscapes',
    slug: 'audio',
    key: 'Nav.Soundscapes.Label',
    Icon: Headphones,
    section: 'play',
  },
  { to: '/app/photos', slug: 'lightbox', key: 'Nav.Photos.Label', Icon: Images, section: 'play' },
  {
    to: '/app/grading',
    slug: 'image-viewer',
    key: 'Nav.Grading.Label',
    Icon: ImageIcon,
    section: 'play',
  },
  { to: '/app/chess', slug: 'chess-board', key: 'Nav.Chess.Label', Icon: Crown, section: 'play' },
  {
    to: '/app/orchard-game',
    slug: 'mini-unity',
    key: 'Nav.Game.Label',
    Icon: Gamepad2,
    section: 'play',
  },
  { to: '/app/phone', slug: 'shell', key: 'Nav.Phone.Label', Icon: Smartphone, section: 'play' },
  { to: '/app/devices', slug: 'inputs', key: 'Nav.Devices.Label', Icon: Cable, section: 'play' },
];

/** The router path of a farm page. */
export const demoHref = (p: DemoPage): string => p.to;

/** The old /demo path of a page. */
export const legacyHref = (p: DemoPage): string => (p.slug ? `/demo/${p.slug}` : '/demo');

/** The input device pages: sub pages of the devices page, kept under the same new root. */
export const DEVICE_SLUGS = [
  'keyboard',
  'mouse',
  'touch',
  'pen',
  'gamepad',
  'clipboard',
  'sensors',
] as const;
