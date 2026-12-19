/**
 * nav.tsx: the single list of pages that drives the side menu, the phone bar, the breadcrumbs and the 404 guesses.
 *
 * Where it lives: apps/site/src. Read by Layout (menus), crumbs (trail), NotFound (guesses) and the command palette.
 * Problem: the same pages appear in several menus. If each menu kept its own list, they would drift
 * apart and some pages would go missing from one of them.
 * What it does: NAV is the flat list of design system pages with their labels and paths. navTree builds the menu
 * from it and from the example screens in demoPages.ts: three groups, "Design system" (the components, first),
 * "Screens" (examples built from them, named after the component they show) and "Reference" (docs, project,
 * settings). Nesting stops at two levels. The sample data on the screens is about blueberries; the names are not.
 * Gotcha: add a page to NAV (design system) or DEMO_PAGES (screens), not to a menu. Every menu then picks it up.
 */
import type { SidePanelNode } from '@blue-design/ui';
import {
  Activity,
  AppWindow,
  Blocks,
  BookOpen,
  Circle,
  Code2,
  Compass,
  Database,
  FlaskConical,
  FolderTree,
  Gamepad2,
  GraduationCap,
  History as HistoryIcon,
  Info,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  Mic,
  Monitor,
  Newspaper,
  Palette,
  Scale,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  Users,
  Volume2,
  Zap,
} from 'lucide-react';
import { DEMO_PAGES, demoHref, type FarmSection } from './demoPages';
import type { Lang } from './docTopics';
import { type NavItemKey, navText } from './navItems.i18n';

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

/** Menu sections of the example screens group, in order, with their icon. */
const SCREEN_SECTIONS: { id: FarmSection; key: NavItemKey; Icon: typeof Circle }[] = [
  { id: 'grow', key: 'Nav.Section.Grow.Label', Icon: Layers },
  { id: 'harvest', key: 'Nav.Section.Harvest.Label', Icon: Database },
  { id: 'office', key: 'Nav.Section.Office.Label', Icon: AppWindow },
  { id: 'play', key: 'Nav.Section.Play.Label', Icon: Gamepad2 },
];

const icon = (Icon: typeof Circle) => <Icon className="size-4 shrink-0" aria-hidden />;

/** Ids of the sections and groups (each has a page at /section/<id> listing its children). */
export const SECTION_IDS = [
  'farm',
  'design',
  'grow',
  'harvest',
  'office',
  'play',
  'components',
  'docs',
  'project',
  'settings',
  'about',
];

/**
 * The side menu. `t` translates site catalog keys (page titles that already existed); the farm labels come from
 * navItems.i18n.ts in the language `lang`.
 */
export function navTree(t: (key: never) => string, lang: Lang = 'en'): SidePanelNode[] {
  const tr = t as unknown as (key: string) => string;
  const n = (key: NavItemKey) => navText(lang, key);
  const nav = (to: (typeof NAV)[number]['to']): SidePanelNode => {
    const p = NAV.find((x) => x.to === to) as (typeof NAV)[number];
    return { id: p.to, label: navLabel(t, p), href: p.to, icon: icon(p.Icon) };
  };
  /** A page that is not in NAV (settings, credits, tests): same shape as a NAV leaf. */
  const page = (to: string, label: string, Icon: typeof Circle): SidePanelNode => ({
    id: to,
    label,
    href: to,
    icon: icon(Icon),
  });
  const section = (
    id: string,
    label: string,
    Icon: typeof Circle,
    children: SidePanelNode[],
    heading = false,
  ): SidePanelNode => ({ id, label, children, heading, href: `/section/${id}`, icon: icon(Icon) });

  // The design system comes first: the components are the product, the screens are examples built from them.
  const system: SidePanelNode = section(
    'components',
    n('Nav.Section.Layers.Label'),
    Blocks,
    [
      page('/', n('Nav.Home.Label'), LayoutDashboard),
      nav('/elements'),
      nav('/components'),
      nav('/particles'),
      nav('/audio'),
      nav('/audio/microphone'),
      // A separate app: the side panel links it with a plain anchor (see Layout renderLink).
      page('/design/builder/', tr('Site.Nav.Builder.Label'), LayoutTemplate),
    ],
    true,
  );

  const screens: SidePanelNode = section(
    'farm',
    n('Nav.Farm.Group.Label'),
    Monitor,
    SCREEN_SECTIONS.map((s) =>
      section(
        s.id,
        n(s.key),
        s.Icon,
        DEMO_PAGES.filter((p) => p.section === s.id).map((p) => ({
          id: p.to,
          label: n(p.key),
          href: demoHref(p),
          icon: icon(p.Icon),
        })),
      ),
    ),
    true,
  );

  const reference: SidePanelNode = section(
    'design',
    n('Nav.Design.Group.Label'),
    BookOpen,
    [
      // Documentation is kept apart from the demos: how things work and how to use them.
      section('docs', n('Nav.Section.Docs.Label'), GraduationCap, [
        nav('/wiki'),
        nav('/docs'),
        nav('/blog'),
      ]),
      section('project', tr('Site.Nav.Project.Label'), ListChecks, [
        nav('/roadmap'),
        nav('/status'),
        nav('/history'),
        nav('/urls'),
        nav('/comparisons'),
        page('/tests', tr('Site.Palette.Tests.Title'), FlaskConical),
        page('/automations', tr('Site.Palette.Automations.Title'), Zap),
      ]),
      section('settings', tr('Site.Nav.Settings.Label'), Settings, [
        page('/settings/appearance', tr('Site.Palette.Appearance.Title'), Palette),
        page('/settings/audio', tr('Site.Palette.Audio.Title'), Volume2),
        page('/settings/onboarding', n('Nav.Onboarding.Label'), Compass),
      ]),
      section('about', tr('Site.Page.About.Title'), Info, [
        { ...nav('/about'), label: n('Nav.About.Overview.Label') },
        page('/about/credits', tr('Site.Palette.Credits.Title'), Users),
        page('/about/brand', tr('Site.Palette.Brand.Title'), Palette),
        page('/about/licenses', tr('Site.Palette.Licenses.Title'), Scale),
        page('/privacy', tr('Site.Palette.Privacy.Title'), ShieldCheck),
      ]),
    ],
    true,
  );
  return [system, screens, reference];
}

/** Every page of the menu, in order: the phone More sheet and the palette read this flat list. */
export function navLeaves(tree: readonly SidePanelNode[]): SidePanelNode[] {
  return tree.flatMap((node) => (node.children ? navLeaves(node.children) : [node]));
}
