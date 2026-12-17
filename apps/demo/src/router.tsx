/**
 * router.tsx: the address map of the demo, which URL shows which page.
 *
 * Where it lives: apps/demo/src. main.tsx hands the router to RouterProvider.
 * Problem: every demo page must have a real, shareable URL, so a link restores the same view
 * (the project rule: every page is in the URL). Routes are the single list that says what exists.
 * What it does: builds a TanStack Router tree under the basepath /design/demo. Layout is the root
 * (with NotFound for unknown paths). The Showcase, SyncDemo and Assistant are loaded eagerly, and
 * the heavier pages (Audio, 3D) are loaded lazily so the first page stays light.
 * Gotcha: when you add a page, add it here and to the navigation in Layout.tsx.
 */
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { Assistant } from './Assistant';
import { Layout } from './Layout';
import { NotFound } from './NotFound';
import { Showcase } from './Showcase';
import { SyncDemo } from './SyncDemo';

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound });

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: Showcase }),
  createRoute({ getParentRoute: () => rootRoute, path: '/sync', component: SyncDemo }),
  createRoute({ getParentRoute: () => rootRoute, path: '/assistant', component: Assistant }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/audio',
    component: lazyRouteComponent(() => import('./AudioDemo')),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/issues',
    component: lazyRouteComponent(() =>
      import('./IssuesDemo').then((m) => ({ default: m.IssuesDemo })),
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/data',
    component: lazyRouteComponent(() =>
      import('./DataDemo').then((m) => ({ default: m.DataDemo })),
    ),
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/3d',
    component: lazyRouteComponent(() => import('./Scene3D')),
  }),
]);

export const router = createRouter({ routeTree, basepath: '/design/demo' });
