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
import { AudioSettingsPage } from '@blue-design/audio';
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { AboutIndex, Brand, Credits, Licenses } from './About';
import { AppearanceSettingsPage } from './AppearanceSettings';
import { Audio } from './Audio';
import { Automations } from './Automations';
import { Blog } from './Blog';
import { BlogPostPage } from './BlogPost';
import { Changelog } from './Changelog';
import { Comparisons } from './Comparisons';
import { DeveloperToolsPage } from './DeveloperTools';
import { Docs, Wiki } from './Docs';
import { TopicPage } from './DocTopicPage';
import { demoRoutes } from './demo/routes';
import { ALL_TOPICS, topicPath } from './docTopics';
import { History } from './History';
import { LabsSettingsPage } from './LabsSettings';
import { Landing } from './Landing';
import { Layout } from './Layout';
import { Microphone } from './Microphone';
import { NotFound } from './NotFound';
import { SECTION_IDS } from './nav';
import { OnboardingPage, OnboardingSettingsPage } from './Onboarding';
import { ParticlesPage } from './Particles';
import { Components, Elements } from './pages';
import { Roadmap } from './Roadmap';
import { SectionPage } from './SectionPage';
import { Status } from './Status';
import { SharePage } from './share/SharePage';
import { Tests } from './TestsPage';
import { Urls } from './Urls';

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound });

const page = (path: string, component: () => React.JSX.Element) =>
  createRoute({ getParentRoute: () => rootRoute, path, component });

const routeTree = rootRoute.addChildren([
  page('/', Landing),
  page('/elements', Elements),
  page('/components', Components),
  page('/particles', ParticlesPage),
  page('/audio', Audio),
  page('/audio/microphone', Microphone),
  page('/roadmap', Roadmap),
  page('/status', Status),
  page('/tests', Tests),
  page('/urls', Urls),
  page('/share', SharePage),
  page('/comparisons', Comparisons),
  page('/history', History),
  page('/automations', Automations),
  page('/about', AboutIndex),
  page('/about/credits', Credits),
  page('/about/brand', Brand),
  page('/about/licenses', Licenses),
  page('/settings/appearance', () => <AppearanceSettingsPage />),
  page('/settings/audio', () => <AudioSettingsPage />),
  page('/settings/experimental', LabsSettingsPage),
  page('/about/developer', DeveloperToolsPage),
  page('/onboarding', () => <OnboardingPage step={0} />),
  page('/onboarding/theme', () => <OnboardingPage step={1} />),
  page('/onboarding/tour', () => <OnboardingPage step={2} />),
  page('/settings/onboarding', () => <OnboardingSettingsPage />),
  page('/wiki', Wiki),
  page('/docs', Docs),
  page('/blog', Blog),
  page('/changelog', Changelog),
  page('/blog/$slug', BlogPostPage),
  ...SECTION_IDS.map((id) => page(`/section/${id}`, () => <SectionPage id={id} />)),
  ...demoRoutes(rootRoute),
  ...ALL_TOPICS.map((topic) => page(`/${topicPath(topic)}`, () => <TopicPage topic={topic} />)),
]);

// Real paths (no #): every page is a URL. The build writes one index.html per route and the Worker serves a real 404 for the rest.
export const router = createRouter({ routeTree, basepath: '/design' });
