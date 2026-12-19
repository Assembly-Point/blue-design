/**
 * router.tsx: the address map of the wiki, which URL shows which page, under the /design base.
 *
 * Where it lives: apps/site/src. main.tsx hands the router to RouterProvider.
 * Problem: every wiki page needs a real, shareable URL (no hash routes), and the build must know the
 * full list to write one index.html per page.
 * What it does: builds the TanStack Router tree from the page components, with Layout as the root,
 * NotFound for unknown paths, and a basepath of /design. Heavy pages are loaded lazily.
 * Gotcha: real paths only, no #. A new page needs a route here and an entry in NAV (nav.tsx).
 */
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouteComponent,
} from '@tanstack/react-router';
import type { ComponentType } from 'react';
import { demoRoutes } from './demo/routes';
import { ALL_TOPICS, topicPath } from './docTopics';
import { Landing } from './Landing';
import { Layout } from './Layout';
import { NotFound } from './NotFound';
import { SECTION_IDS } from './nav';

// Every page but the landing loads on demand, so a first visit downloads only the shell and the
// landing (scripts/bundle-budget.json keeps it that way). lazyRouteComponent lets the router load
// the chunk before it swaps pages, so there is no blank flash. A page that needs props gets a
// zero-prop wrapper here, so it keeps that preload too.
const lazy = <M,>(load: () => Promise<M>, pick: (m: M) => ComponentType) =>
  lazyRouteComponent(() => load().then((m) => ({ default: pick(m) })));

const about = () => import('./About');
const docs = () => import('./Docs');
const onboarding = () => import('./Onboarding');
const pages = () => import('./pages');

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound });

const page = (path: string, component: RouteComponent) =>
  createRoute({ getParentRoute: () => rootRoute, path, component });

const routeTree = rootRoute.addChildren([
  page('/', Landing),
  page(
    '/elements',
    lazy(pages, (m) => m.Elements),
  ),
  page(
    '/components',
    lazy(pages, (m) => m.Components),
  ),
  page(
    '/particles',
    lazy(
      () => import('./Particles'),
      (m) => m.ParticlesPage,
    ),
  ),
  page(
    '/audio',
    lazy(
      () => import('./Audio'),
      (m) => m.Audio,
    ),
  ),
  page(
    '/audio/microphone',
    lazy(
      () => import('./Microphone'),
      (m) => m.Microphone,
    ),
  ),
  page(
    '/roadmap',
    lazy(
      () => import('./Roadmap'),
      (m) => m.Roadmap,
    ),
  ),
  page(
    '/status',
    lazy(
      () => import('./Status'),
      (m) => m.Status,
    ),
  ),
  page(
    '/tests',
    lazy(
      () => import('./TestsPage'),
      (m) => m.Tests,
    ),
  ),
  page(
    '/urls',
    lazy(
      () => import('./Urls'),
      (m) => m.Urls,
    ),
  ),
  page(
    '/share',
    lazy(
      () => import('./share/SharePage'),
      (m) => m.SharePage,
    ),
  ),
  page(
    '/comparisons',
    lazy(
      () => import('./Comparisons'),
      (m) => m.Comparisons,
    ),
  ),
  page(
    '/history',
    lazy(
      () => import('./History'),
      (m) => m.History,
    ),
  ),
  page(
    '/automations',
    lazy(
      () => import('./Automations'),
      (m) => m.Automations,
    ),
  ),
  page(
    '/about',
    lazy(about, (m) => m.AboutIndex),
  ),
  page(
    '/about/credits',
    lazy(about, (m) => m.Credits),
  ),
  page(
    '/about/brand',
    lazy(about, (m) => m.Brand),
  ),
  page(
    '/about/licenses',
    lazy(about, (m) => m.Licenses),
  ),
  page(
    '/privacy',
    lazy(
      () => import('./Privacy'),
      (m) => m.Privacy,
    ),
  ),
  page(
    '/settings/appearance',
    lazy(
      () => import('./AppearanceSettings'),
      (m) => () => <m.AppearanceSettingsPage />,
    ),
  ),
  page(
    '/settings/audio',
    lazy(
      () => import('@blue-design/audio'),
      (m) => () => <m.AudioSettingsPage />,
    ),
  ),
  page(
    '/settings/experimental',
    lazy(
      () => import('./LabsSettings'),
      (m) => m.LabsSettingsPage,
    ),
  ),
  page(
    '/about/developer',
    lazy(
      () => import('./DeveloperTools'),
      (m) => m.DeveloperToolsPage,
    ),
  ),
  page(
    '/onboarding',
    lazy(onboarding, (m) => () => <m.OnboardingPage step={0} />),
  ),
  page(
    '/onboarding/theme',
    lazy(onboarding, (m) => () => <m.OnboardingPage step={1} />),
  ),
  page(
    '/onboarding/tour',
    lazy(onboarding, (m) => () => <m.OnboardingPage step={2} />),
  ),
  page(
    '/settings/onboarding',
    lazy(onboarding, (m) => () => <m.OnboardingSettingsPage />),
  ),
  page(
    '/wiki',
    lazy(docs, (m) => m.Wiki),
  ),
  page(
    '/docs',
    lazy(docs, (m) => m.Docs),
  ),
  page(
    '/blog',
    lazy(
      () => import('./Blog'),
      (m) => m.Blog,
    ),
  ),
  page(
    '/changelog',
    lazy(
      () => import('./Changelog'),
      (m) => m.Changelog,
    ),
  ),
  page(
    '/blog/$slug',
    lazy(
      () => import('./BlogPost'),
      (m) => m.BlogPostPage,
    ),
  ),
  ...SECTION_IDS.map((id) =>
    page(
      `/section/${id}`,
      lazy(
        () => import('./SectionPage'),
        (m) => () => <m.SectionPage id={id} />,
      ),
    ),
  ),
  ...demoRoutes(rootRoute),
  ...ALL_TOPICS.map((topic) =>
    page(
      `/${topicPath(topic)}`,
      lazy(
        () => import('./DocTopicPage'),
        (m) => () => <m.TopicPage topic={topic} />,
      ),
    ),
  ),
]);

// Real paths (no #): every page is a URL. The build writes one index.html per route and the Worker serves a real 404 for the rest.
export const router = createRouter({ routeTree, basepath: '/design' });
