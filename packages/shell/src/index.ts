/**
 * index.ts: public entry point of @blue-design/shell, the app chrome every Blue Design app reuses.
 *
 * Context: packages/shell is the set of screens and pieces around the content of an app: the layout,
 * the navigation, Settings, About, the mixer, the update banners, the debug log and the security
 * panel. Apps import from '@blue-design/shell' and do not reach into src/ files, so this barrel is the contract.
 * What it exports: the layout (AppShell, Widget), the navigation (MobileNav, Tabs, DockTabs), Settings,
 * About and its credits and licences, the mixer, the update and build status pieces, the debug log,
 * the data export and delete dialogs, the message table, and the storage and flag helpers.
 * Gotcha: a new public symbol must be re-exported here, or no app can import it.
 */
export {
  About,
  type AboutProps,
  type Credit,
  CreditsCarousel,
  CreditsRoll,
  Licenses,
  type Notice,
} from './About';
export { type Bus, MixerList, type MixerProps, MixerStrips, useMixer } from './AudioMixer';
export {
  type BrandColor,
  type BrandFile,
  type BrandFont,
  type BrandKit,
  BrandPage,
} from './BrandPage';
export { type BlogPost, buildRss, type FeedOptions, sortPosts } from './blog';
export { BRAND_PNG_SIZE, renderSvgToPng } from './brand-png';
export {
  type BuildPayload,
  buildCiFetcher,
  ciFromBuild,
  fetchBuildSha,
  isNewBuild,
} from './build-live';
export { CiPill, useCiRun } from './CiPill';
export { shellMessages, useT } from './catalog';
export {
  type CiFetcher,
  type CiRun,
  type CiStatus,
  ciEtaSeconds,
  ciProgress,
  median,
} from './ci-progress';
export { type BannerInfo, bannerLines, printBanner } from './console-banner';
export { DeleteAllDialog, ExportAllDialog } from './DataDialogs';
export { DebugLog } from './DebugLog';
export {
  buildExport,
  type DataSource,
  deleteIndexedDb,
  type WipeTargets,
  wipeAll,
} from './data-ops';
export { appLog, copyForAi, createLog, filterByLevel, type LogLevel } from './debug-log';
export { getFlags, setFlag, useFlags } from './flags';
export { GoogleSignInButton } from './GoogleSignIn';
export { AppShell, type AppShellProps, Widget } from './Layout';
export { BuildBanner, BuildCi } from './LiveBuild';
export { resizePanel, sizeForWidth, type TabDef, visibleTabs } from './layout-math';
export { effectiveGain, loadMixer, type MixerState, saveMixer } from './mixer';
export { DockTabs, MobileNav, type NavBadge, type NavItem, type TabItem, Tabs } from './Nav';
export { NewBuildBanner } from './NewBuildBanner';
export { type NotFoundRoute, SmartNotFound, suggestRoutes } from './NotFound';
export { Btn, Row } from './parts';
export { SecurityPanel } from './SecurityPanel';
export { type SettingsProps, SettingsWindow, settingsIndex } from './Settings';
export { SignInCard } from './SignInCard';
export { Splash } from './Splash';
export { SwUpdateBanner } from './SwUpdateBanner';
export {
  SECTION_IDS,
  type SectionId,
  searchSettings,
  sectionFromSearch,
  withSection,
} from './settings-nav';
export {
  BACKDROP_SCREENSHOT,
  BLUE_DESIGN_ACCENT_SHADOW,
  BLUE_DESIGN_LOGO,
  type SignInBrand,
} from './signInBrand';
export { UpdateChangelog, UpdatePill, UpdateStrip, useNewVersion } from './Update';
export { canReload, hasUnsavedWork, registerUnsavedGuard } from './unsaved-guard';
export { setUpdateWaiting } from './update-store';
export { fetchVersion, isNewer, type VersionInfo } from './version';
