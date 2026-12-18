/**
 * routes.tsx: the demo pages (the former live demos) as routes of the one app, under /app, plus the redirects
 * from their old /demo addresses.
 *
 * Problem: the demos used to live under /demo with component names. Blue Design shows them as the pages of an app
 * (sample data: a blueberry farm), so each has a real-feeling address, and every old link and bookmark must keep working.
 * What it does: returns the /app routes for the root route (heavy pages load lazily), and one redirect route per
 * old /demo address that sends the visitor to the new one, keeping the query string.
 * Gotcha: a new page needs a route here, an entry in demoPages.ts, lines in scripts/routes.mjs (ROUTES and
 * REDIRECTS) and a label in navItems.i18n.ts. The pages are also listed in the menu by demoPages.ts.
 */
import { type AnyRoute, createRoute, lazyRouteComponent, redirect } from '@tanstack/react-router';
import { DEMO_PAGES, DEVICE_SLUGS, legacyHref } from '../demoPages';
import { Assistant } from './Assistant';
import { SettingsRoute } from './SettingsRoute';
import { Showcase } from './Showcase';
import { SyncDemo } from './SyncDemo';

/** Pages that load on demand: the new path and the component loader. */
const LAZY: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  '/app/leaf-scanner': () => import('./CameraDemo').then((m) => ({ default: m.CameraDemo })),
  '/app/chess': () => import('./ChessBoardDemo').then((m) => ({ default: m.ChessBoardDemo })),
  '/app/recipes': () => import('./PagerDemo').then((m) => ({ default: m.PagerDemo })),
  '/app/phone': () => import('./ShellBadgesDemo').then((m) => ({ default: m.ShellBadgesDemo })),
  '/app/new-field': () => import('./WizardDemo').then((m) => ({ default: m.WizardDemo })),
  '/app/harvest': () => import('./ProgressDemo').then((m) => ({ default: m.ProgressDemo })),
  '/app/photos': () => import('./LightboxDemo').then((m) => ({ default: m.LightboxDemo })),
  '/app/grading': () => import('./ImageViewerDemo').then((m) => ({ default: m.ImageViewerDemo })),
  '/app/soundscapes': () => import('./AudioDemo'),
  '/app/irrigation': () => import('./GraphDemo').then((m) => ({ default: m.GraphDemo })),
  '/app/pests': () => import('./IssuesDemo').then((m) => ({ default: m.IssuesDemo })),
  '/app/kitchen': () => import('./DataDemo').then((m) => ({ default: m.DataDemo })),
  '/app/planting-log': () => import('./GithubDemo').then((m) => ({ default: m.GithubDemo })),
  '/app/buyers': () => import('./GmailDemo').then((m) => ({ default: m.GmailDemo })),
  '/app/yields': () => import('./SheetsDemo').then((m) => ({ default: m.SheetsDemo })),
  '/app/journal': () => import('./DocsDemo').then((m) => ({ default: m.DocsDemo })),
  '/app/share': () => import('../share/ShareBuilder'),
  '/app/orchard': () => import('./Scene3D'),
  '/app/orchard-game': () => import('./MiniUnityDemo'),
  '/app/devices': () => import('../inputs/InputsIndex').then((m) => ({ default: m.InputsIndex })),
  '/app/devices/keyboard': () =>
    import('../inputs/KeyboardInput').then((m) => ({ default: m.KeyboardInput })),
  '/app/devices/mouse': () =>
    import('../inputs/MouseInput').then((m) => ({ default: m.MouseInput })),
  '/app/devices/touch': () =>
    import('../inputs/TouchInput').then((m) => ({ default: m.TouchInput })),
  '/app/devices/pen': () => import('../inputs/PenInput').then((m) => ({ default: m.PenInput })),
  '/app/devices/gamepad': () =>
    import('../inputs/GamepadInput').then((m) => ({ default: m.GamepadInput })),
  '/app/devices/clipboard': () =>
    import('../inputs/ClipboardInput').then((m) => ({ default: m.ClipboardInput })),
  '/app/devices/sensors': () =>
    import('../inputs/SensorsInput').then((m) => ({ default: m.SensorsInput })),
};

/** Old /demo address and its new path, one per page (and per device sub page). */
export const LEGACY_REDIRECTS: Array<[string, string]> = [
  ...DEMO_PAGES.map((p): [string, string] => [legacyHref(p), p.to]),
  ...DEVICE_SLUGS.map((s): [string, string] => [`/demo/inputs/${s}`, `/app/devices/${s}`]),
  ['/section/reference', '/section/docs'],
  ['/section/help', '/section/docs'],
];

export function demoRoutes(root: AnyRoute) {
  const route = (path: string, component: ReturnType<typeof lazyRouteComponent>) =>
    createRoute({ getParentRoute: () => root, path, component });
  return [
    createRoute({ getParentRoute: () => root, path: '/app/operations', component: Showcase }),
    createRoute({ getParentRoute: () => root, path: '/app/picking', component: SyncDemo }),
    // The catalog variant previews are a design-system tool, so they stay under /demo.
    route(
      '/demo/variants',
      lazyRouteComponent(() =>
        import('./VariantPreview').then((m) => ({ default: m.VariantIndexPage })),
      ),
    ),
    route(
      '/demo/variant/$id',
      lazyRouteComponent(() =>
        import('./VariantPreview').then((m) => ({ default: m.VariantPreviewPage })),
      ),
    ),
    createRoute({ getParentRoute: () => root, path: '/app/berry-sage', component: Assistant }),
    createRoute({
      getParentRoute: () => root,
      path: '/app/profile',
      component: SettingsRoute,
      validateSearch: (s: Record<string, unknown>) => ({
        settings: typeof s.settings === 'string' ? s.settings : undefined,
      }),
    }),
    ...Object.entries(LAZY).map(([path, load]) => route(path, lazyRouteComponent(load))),
    ...LEGACY_REDIRECTS.map(([from, to]) =>
      createRoute({
        getParentRoute: () => root,
        path: from,
        // The old address keeps its query string (for example ?settings=profile on the profile page).
        beforeLoad: ({ location }) => {
          throw redirect({ to, search: location.search as never, replace: true });
        },
      }),
    ),
  ];
}
