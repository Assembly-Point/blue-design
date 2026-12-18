/**
 * routes.tsx: the live demos as routes of the one app, under /demo.
 *
 * Problem: the demo used to be a second app with its own layout. It is now part of the site, so the
 * navigation, search and theme are shared.
 * What it does: returns the /demo routes for the root route. Heavy demos load lazily.
 * Gotcha: a new demo needs a route here, a line in scripts/routes.mjs and a leaf in nav.tsx.
 */
import { type AnyRoute, createRoute, lazyRouteComponent } from '@tanstack/react-router';
import { Assistant } from './Assistant';
import { SettingsRoute } from './SettingsRoute';
import { Showcase } from './Showcase';
import { SyncDemo } from './SyncDemo';

export function demoRoutes(root: AnyRoute) {
  const lazy = (path: string, component: ReturnType<typeof lazyRouteComponent>) =>
    createRoute({ getParentRoute: () => root, path, component });
  return [
    createRoute({ getParentRoute: () => root, path: '/demo', component: Showcase }),
    createRoute({ getParentRoute: () => root, path: '/demo/sync', component: SyncDemo }),
    lazy(
      '/demo/variants',
      lazyRouteComponent(() =>
        import('./VariantPreview').then((m) => ({ default: m.VariantIndexPage })),
      ),
    ),
    lazy(
      '/demo/variant/$id',
      lazyRouteComponent(() =>
        import('./VariantPreview').then((m) => ({ default: m.VariantPreviewPage })),
      ),
    ),
    createRoute({ getParentRoute: () => root, path: '/demo/assistant', component: Assistant }),
    createRoute({
      getParentRoute: () => root,
      path: '/demo/settings',
      component: SettingsRoute,
      validateSearch: (s: Record<string, unknown>) => ({
        settings: typeof s.settings === 'string' ? s.settings : undefined,
      }),
    }),
    lazy(
      '/demo/camera',
      lazyRouteComponent(() => import('./CameraDemo').then((m) => ({ default: m.CameraDemo }))),
    ),
    lazy(
      '/demo/chess-board',
      lazyRouteComponent(() =>
        import('./ChessBoardDemo').then((m) => ({ default: m.ChessBoardDemo })),
      ),
    ),
    lazy(
      '/demo/pager',
      lazyRouteComponent(() => import('./PagerDemo').then((m) => ({ default: m.PagerDemo }))),
    ),
    lazy(
      '/demo/shell',
      lazyRouteComponent(() =>
        import('./ShellBadgesDemo').then((m) => ({ default: m.ShellBadgesDemo })),
      ),
    ),
    lazy(
      '/demo/wizard',
      lazyRouteComponent(() => import('./WizardDemo').then((m) => ({ default: m.WizardDemo }))),
    ),
    lazy(
      '/demo/progress',
      lazyRouteComponent(() => import('./ProgressDemo').then((m) => ({ default: m.ProgressDemo }))),
    ),
    lazy(
      '/demo/lightbox',
      lazyRouteComponent(() => import('./LightboxDemo').then((m) => ({ default: m.LightboxDemo }))),
    ),
    lazy(
      '/demo/image-viewer',
      lazyRouteComponent(() =>
        import('./ImageViewerDemo').then((m) => ({ default: m.ImageViewerDemo })),
      ),
    ),
    lazy(
      '/demo/audio',
      lazyRouteComponent(() => import('./AudioDemo')),
    ),
    lazy(
      '/demo/graph',
      lazyRouteComponent(() => import('./GraphDemo').then((m) => ({ default: m.GraphDemo }))),
    ),
    lazy(
      '/demo/issues',
      lazyRouteComponent(() => import('./IssuesDemo').then((m) => ({ default: m.IssuesDemo }))),
    ),
    lazy(
      '/demo/data',
      lazyRouteComponent(() => import('./DataDemo').then((m) => ({ default: m.DataDemo }))),
    ),
    lazy(
      '/demo/github',
      lazyRouteComponent(() => import('./GithubDemo').then((m) => ({ default: m.GithubDemo }))),
    ),
    lazy(
      '/demo/gmail',
      lazyRouteComponent(() => import('./GmailDemo').then((m) => ({ default: m.GmailDemo }))),
    ),
    lazy(
      '/demo/sheets',
      lazyRouteComponent(() => import('./SheetsDemo').then((m) => ({ default: m.SheetsDemo }))),
    ),
    lazy(
      '/demo/docs',
      lazyRouteComponent(() => import('./DocsDemo').then((m) => ({ default: m.DocsDemo }))),
    ),
    lazy(
      '/demo/inputs',
      lazyRouteComponent(() =>
        import('../inputs/InputsIndex').then((m) => ({ default: m.InputsIndex })),
      ),
    ),
    lazy(
      '/demo/inputs/keyboard',
      lazyRouteComponent(() =>
        import('../inputs/KeyboardInput').then((m) => ({ default: m.KeyboardInput })),
      ),
    ),
    lazy(
      '/demo/inputs/mouse',
      lazyRouteComponent(() =>
        import('../inputs/MouseInput').then((m) => ({ default: m.MouseInput })),
      ),
    ),
    lazy(
      '/demo/inputs/touch',
      lazyRouteComponent(() =>
        import('../inputs/TouchInput').then((m) => ({ default: m.TouchInput })),
      ),
    ),
    lazy(
      '/demo/inputs/pen',
      lazyRouteComponent(() => import('../inputs/PenInput').then((m) => ({ default: m.PenInput }))),
    ),
    lazy(
      '/demo/inputs/gamepad',
      lazyRouteComponent(() =>
        import('../inputs/GamepadInput').then((m) => ({ default: m.GamepadInput })),
      ),
    ),
    lazy(
      '/demo/inputs/clipboard',
      lazyRouteComponent(() =>
        import('../inputs/ClipboardInput').then((m) => ({ default: m.ClipboardInput })),
      ),
    ),
    lazy(
      '/demo/inputs/sensors',
      lazyRouteComponent(() =>
        import('../inputs/SensorsInput').then((m) => ({ default: m.SensorsInput })),
      ),
    ),
    lazy(
      '/demo/3d',
      lazyRouteComponent(() => import('./Scene3D')),
    ),
    lazy(
      '/demo/mini-unity',
      lazyRouteComponent(() => import('./MiniUnityDemo')),
    ),
  ];
}
