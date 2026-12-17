import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { Comparisons } from './Comparisons';
import { Layout } from './Layout';
import { Magic } from './Magic';
import { NotFound } from './NotFound';
import { Components, Elements, Philosophy } from './pages';
import { Roadmap } from './Roadmap';
import { Status } from './Status';
import { Systems } from './SystemsPage';
import { Urls } from './Urls';

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound });

const page = (path: string, component: () => React.JSX.Element) =>
  createRoute({ getParentRoute: () => rootRoute, path, component });

const routeTree = rootRoute.addChildren([
  page('/', Philosophy),
  page('/philosophy', Philosophy),
  page('/elements', Elements),
  page('/components', Components),
  page('/systems', Systems),
  page('/magic', Magic),
  page('/roadmap', Roadmap),
  page('/status', Status),
  page('/urls', Urls),
  page('/comparisons', Comparisons),
]);

// Real paths (no #): every page is a URL. The build writes one index.html per route and the Worker serves a real 404 for the rest.
export const router = createRouter({ routeTree, basepath: '/design' });
