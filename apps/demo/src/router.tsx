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
