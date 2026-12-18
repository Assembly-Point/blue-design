/**
 * routes.mjs: the list of client-side pages each app serves
 * The single-page apps need to know their own page paths so the static build can create one file per page.
 * ROUTES lists the pages of each app under its base path, such as /design for the wiki, and REDIRECTS holds the old URLs that must still work.
 * build.mjs reads this file to create the pages, so a new page is added here and nowhere else.
 * The URLs follow the agreed tree, so add a page here in the same change that adds the route in the app.
 * This file only holds data: it has no side effects, so any script can import it safely.
 */

export const ROUTES = {
  '/design': [
    'elements',
    'components',
    'particles',
    'audio',
    'audio/microphone',
    'roadmap',
    'status',
    'urls',
    'tests',
    'settings/appearance',
    'settings/audio',
    'onboarding',
    'onboarding/theme',
    'onboarding/tour',
    'comparisons',
    'history',
    'automations',
    'about',
    'about/credits',
    'about/brand',
    'about/licenses',
    'about/developer',
    'settings/experimental',
    'settings/onboarding',
    'section/design',
    'section/layers',
    'section/audio',
    'section/reference',
    'section/project',
    'section/help',
    'section/settings',
    'wiki',
    'wiki/elements',
    'wiki/components',
    'wiki/themes',
    'docs',
    'docs/tokens',
    'docs/architecture',
    'docs/api',
    'docs/contributing',
    // Keep in step with SITE_POSTS in apps/site/src/blog-posts.ts (one static page per post).
    'blog',
    'changelog',
    'blog/welcome',
    // The live demos are part of the same app.
    'demo',
    'demo/sync',
    // Every catalog variant is previewable at demo/variant/<id>; build.mjs writes those folders from the catalog.
    'demo/variants',
    'demo/assistant',
    'demo/settings',
    'demo/audio',
    'demo/camera',
    'demo/chess-board',
    'demo/pager',
    'demo/shell',
    'demo/wizard',
    'demo/progress',
    'demo/lightbox',
    'demo/image-viewer',
    'demo/graph',
    'demo/issues',
    'demo/data',
    'demo/github',
    'demo/gmail',
    'demo/sheets',
    'demo/docs',
    'demo/inputs',
    'demo/inputs/keyboard',
    'demo/inputs/mouse',
    'demo/inputs/touch',
    'demo/inputs/pen',
    'demo/inputs/gamepad',
    'demo/inputs/clipboard',
    'demo/inputs/sensors',
    'demo/3d',
    'demo/mini-unity',
  ],
  // Apps with no public pages yet: they still get their own robots.txt and sitemap.xml.
  '/design/builder': [],
};

// Renamed or guessed URLs keep working: [from, to]. Written to dist/_redirects as permanent redirects.
export const REDIRECTS = [
  ['/design/philosophy', '/design/elements'],
  ['/design/systems', '/design/roadmap'],
  ['/design/url-structure', '/design/urls'],
  ['/design/url-structure/', '/design/urls'],
];
