import { AudioSettingsPage } from '@apds/audio';
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { AboutIndex, Brand, Credits, Licenses } from './About';
import { AppearanceSettingsPage } from './AppearanceSettings';
import { Audio } from './Audio';
import { Blog } from './Blog';
import { Comparisons } from './Comparisons';
import { Docs, Wiki } from './Docs';
import { topicRoute } from './DocTopicPage';
import { ALL_TOPICS } from './docTopics';
import { Layout } from './Layout';
import { Magic } from './Magic';
import { NotFound } from './NotFound';
import { Components, Elements, Philosophy } from './pages';
import { Roadmap } from './Roadmap';
import { Status } from './Status';
import { Systems } from './SystemsPage';
import { Tests } from './TestsPage';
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
  page('/audio', Audio),
  page('/roadmap', Roadmap),
  page('/status', Status),
  page('/tests', Tests),
  page('/urls', Urls),
  page('/comparisons', Comparisons),
  page('/about', AboutIndex),
  page('/about/credits', Credits),
  page('/about/brand', Brand),
  page('/about/licenses', Licenses),
  page('/settings/appearance', () => <AppearanceSettingsPage />),
  page('/settings/audio', () => <AudioSettingsPage />),
  page('/wiki', Wiki),
  page('/docs', Docs),
  page('/blog', Blog),
  ...ALL_TOPICS.map((topic) =>
    page(`/${topic.group === 'wiki' ? 'wiki' : 'docs'}/${topic.slug}`, topicRoute(topic)),
  ),
]);

// Real paths (no #): every page is a URL. The build writes one index.html per route and the Worker serves a real 404 for the rest.
export const router = createRouter({ routeTree, basepath: '/design' });
