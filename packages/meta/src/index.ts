/**
 * index.ts: the public door of @blue-design/meta, the link-preview and sharing package.
 *
 * Where it lives: packages/meta, the package root. Apps and the Worker import from here only.
 *
 * What it gives you, grouped: the tag builders (buildMeta, formatTitle), the head writers for the server
 * (metaToHtml, tagToHtml, rewriteHead, escapeHtml), the <Meta> component for client apps, the share-card
 * sizes and skins, the Hono route that serves cards, and the variants list for the wiki.
 *
 * Worth knowing: add new exports here. The scripts (generate, check-preview) run on their own and are not
 * exported.
 */
export { buildMeta, formatTitle } from './build.js';
export {
  CARD_HEIGHT,
  CARD_WIDTH,
  type CardTokens,
  darkSkin,
  lightSkin,
  renderPanel,
  wrapText,
} from './card.js';
export { escapeHtml, metaToHtml, rewriteHead, tagToHtml } from './html.js';
export {
  type BadgeOptions,
  type SeasonalIconOptions,
  setFavicon,
  setTouchIcon,
  svgDataUrl,
  syncSeasonalIcon,
  withBadge,
} from './live-icon.js';
export { Meta } from './react.js';
export { type HeadTag, imageSchema, type MetaData, type MetaInput, metaSchema } from './schema.js';
export {
  currentSeason,
  easterSunday,
  msUntilTomorrow,
  SEASONS,
  type Season,
  type SeasonId,
  seasonOn,
  seasonOverride,
} from './seasons.js';
export { buildRobots, buildSitemap } from './seo.js';
export {
  pageCardText,
  pageMeta,
  pageUrl,
  SHARE_APP,
  type ShareLang,
  shareSlug,
} from './share-pages.js';
export { type VariantMeta, variants } from './variants.js';
